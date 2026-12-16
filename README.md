# Informed democracy

**English** | [ไทย](README.th.md)

Idea from TK, 16 December 2026. Status: idea, design notes, and a trial MVP.

> **Use your voice with confidence — don't let money or power lead the way.**

> The concept below is the original idea, kept as written. For the critique, refined model, Estonia i-voting case study, and open decisions, see [docs/CRITIQUE-AND-REFINEMENT.md](docs/CRITIQUE-AND-REFINEMENT.md).

## Trial MVP

A no-dependency browser prototype lives in [`web/`](web/). It is a local trial of the full flow: proposing an issue, publishing multiple perspectives, adding public community notes, a gentle reflection step, casting a private vote, changing a vote while voting is open, counting only the latest ballot per voter, and checking a tamper-evident audit trail.

Community notes are saved by the local server in `.data/notes.json`, so everyone using the same server sees them. Ballots and proposals remain browser-local in this trial.

Run it locally:

```bash
npm start
```

Then open <http://localhost:4180>. Run the core tests with `npm test`.

The MVP is a simulation: data stays in browser `localStorage`, identity is a local demo credential, and privacy and audit checks are conceptual demonstrations, not secure election cryptography. Seeded issues are fictional. Do not use it for real elections.

## Introduction

Democracy has been around for a long time. In ancient Greece, citizens gathered in person to debate public questions and have their say. Much has changed since then — yet in our digital and online world, our method of voting is still primitive.

This is an idea for what voting could look like next.

## The idea in one line

Before anyone votes online, they prove who they are, read a fair brief, and sit with a few questions — so a vote comes from understanding, not from someone else's wallet.

## How it works

1. **Identity — online KYC.** The voter is verified as a real citizen or participant before voting.
2. **Information brief — like an executive summary.** A short brief on the issue, with perspectives from both sides and concrete examples (e.g. gun control: a short summary from each side), so the voter can see the shape of the disagreement.
3. **Socratic check — gentle, not a test.** A couple of simple, open questions that check the voter knows about the issue and the stakes involved. It should not be too hard, and it should feel like a conversation rather than a barrier. Its purpose is to know that votes are not bought — that the voter has actually sat with the issue.
4. **Vote — blockchain-verified and private.** Blockchain technology verifies the votes without revealing who voted what: one person, one vote, counted once, with the individual vote kept private.

## Flowchart

```mermaid
flowchart TD
    A[Anyone in the community proposes an issue] --> B[Issue published with a structured question and fair briefs]
    B --> C[Voter proves eligibility without linking identity to the ballot]
    C --> D[Read briefs: multiple perspectives, evidence, and sources]
    D --> E[Gentle reflection questions about the issue and its stakes]
    E --> F[Cast a private vote]
    F --> G{Voting still open?}
    G -->|Yes: re-vote or vote on paper| F2[New ballot replaces the previous one]
    F2 --> G
    G -->|No| H[Separate ballot content from voter identity]
    H --> I[Verified, auditable tally]
    I --> J[Publish the result and audit trail]
```

## Who can raise issues

Issues to vote on are open for citizens or participants to propose — not only for an authority to set. Anyone in the community can surface an issue, and then everyone goes through the same process: brief, questions, private vote.

## Scale

From families up to international issues. The same care, the same brief, the same private verified vote — at the kitchen table, in a community, nationally, or globally.

## What it protects

Thoughtfulness at scale. The brief gives both perspectives, the Socratic check confirms the voter has taken in the issue and its stakes, and the blockchain quietly protects the integrity of the count without exposing the person.
