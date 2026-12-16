import { seedCommunityNotes, seedIssues } from "./data.js";
import {
  createBallot,
  deriveNullifier,
  findLatestBallotForVoter,
  randomId,
  tallyIssue,
  validateProposalInput,
  verifyAuditLog,
  verifyBallotsAgainstAudit,
} from "./core.js";

const STORAGE_KEY = "informed-democracy-mvp-v1";
const app = document.getElementById("app");

let state;
let wizard = { issueId: null, step: 1, verified: false, reflection: {}, choice: null, receipt: null, error: null };
let ui = { auditResult: null, proposalDraft: null, noteDraft: null, noteFeedback: null };

const STRINGS = {
  en: {
    appName: "Informed Democracy",
    appTag: "Trial MVP",
    navIssues: "Issues",
    navPropose: "Propose",
    navInfo: "Info",
    reset: "Reset trial",
    langSwitch: "ไทย",
    homeEyebrow: "Trial MVP · local demo",
    homeTitle: "Use your voice with confidence — don't let money or power lead the way.",
    homeIntro: "A small trial of the Informed Democracy idea: read fair briefs, reflect on the issue, cast a private vote, and change it if you think again.",
    demoNotice: "Demo only — data stays in this browser. Identity checks, ballots, and audit entries are simulated and are not secure for real elections.",
    issuesHeading: "Open issues",
    proposeButton: "Propose an issue",
    perspectivesCount: "{n} perspectives",
    ballotsCast: "{n} ballots cast",
    openIssue: "Open issue",
    statusOpen: "Open for voting",
    seededNote: "Seeded issues are fictional examples for the trial.",
    back: "← All issues",
    questionLabel: "Question",
    briefsHeading: "The briefs",
    perspectiveFor: "In favour",
    perspectiveAgainst: "Against",
    perspectiveOther: "Perspective",
    sourceLabel: "Source",
    noSource: "No source supplied",
    yourVoteHeading: "Your vote",
    yourVoteNone: "You have not voted on this issue yet.",
    yourVoteIs: "Your latest recorded ballot: {choice}",
    receiptLabel: "Receipt: {code}",
    voteButton: "Vote on this issue",
    changeVoteButton: "Change my vote",
    viewTally: "Jump to tally",
    tallyHeading: "Tally",
    validBallots: "Valid ballots counted: {n}",
    totalBallots: "Ballots cast including changes: {n}",
    auditHeading: "Audit trail",
    verifyAudit: "Verify audit trail",
    auditValid: "Audit chain is valid.",
    auditInvalid: "Audit chain mismatch detected.",
    auditEmpty: "No ballots recorded yet.",
    auditSeq: "Seq",
    auditEvent: "Event",
    auditBallotHash: "Ballot hash",
    auditTime: "Time",
    auditEventBallot: "Ballot recorded",
    privacyNote: "Choices are shown only as anonymous totals. In a real system, eligibility, ballot secrecy, and tallying require unlinkable credentials and verifiable cryptography.",
    notesHeading: "Community notes",
    notesIntro: "Anyone can add context, evidence, or a correction. Notes are public and shown beside the issue.",
    notesEmpty: "No community notes yet. Add the first one.",
    noteAddHeading: "Add a community note",
    noteBodyLabel: "Note",
    noteBodyPlaceholder: "Add context, a source, or a correction...",
    noteSourceLabel: "Source link or reference (optional)",
    noteSubmit: "Post note",
    noteMissing: "Write a note before posting.",
    notePosted: "Note added.",
    noteError: "Could not save the note. Try again.",
    noteBadge: "Community note",
    notFound: "Issue not found.",
    stepLabel: "Step {n} of 4",
    stepIdentity: "Verify eligibility",
    stepBrief: "Read the briefs",
    stepReflection: "Reflect",
    stepBallot: "Cast your vote",
    backToIssue: "← Back to issue",
    identityTitle: "Prove you can participate",
    identityBody: "This trial uses a local demo credential stored only in this browser. No real identity documents are collected. A real system would use unlinkable eligibility credentials.",
    identityButton: "Verify as demo participant",
    identityDone: "Eligible participant confirmed.",
    identityPrivacy: "Eligibility is checked separately from the ballot content.",
    continueButton: "Continue",
    briefTitle: "See the shape of the disagreement",
    briefNote: "Read each perspective and the sources behind it.",
    briefContinue: "I have read the briefs",
    reflectionTitle: "Sit with the question",
    reflectionBody: "These questions are not graded and are not stored. They are only here to help you think about the issue and who it affects.",
    reflectionPlaceholder: "Write a few words...",
    reflectionHint: "Write at least a few words, or skip this step.",
    reflectionContinue: "Continue to ballot",
    reflectionSkip: "Skip reflection for now",
    ballotTitle: "Cast your private vote",
    ballotNote: "You can change your vote while voting is open. Only your latest ballot counts.",
    ballotFor: "In favour",
    ballotAgainst: "Against",
    ballotAbstain: "Abstain",
    ballotSubmit: "Cast private vote",
    ballotMissing: "Choose an option before casting your vote.",
    receiptTitle: "Vote recorded",
    receiptBody: "Your receipt proves your ballot was recorded without revealing your choice.",
    receiptRevoteNote: "Changed your mind? You can replace this vote while voting is open; only your latest ballot counts.",
    receiptChange: "Change my vote",
    receiptBack: "Back to the issue",
    proposeTitle: "Propose an issue",
    proposeIntro: "Anyone in the community can raise an issue. Give a clear question, at least two perspectives, and sources where possible.",
    fieldTitle: "Issue title",
    fieldQuestion: "Question put to the vote",
    fieldFor: "Perspective in favour",
    fieldAgainst: "Perspective against",
    fieldSourceFor: "Source for in favour (optional)",
    fieldSourceAgainst: "Source against (optional)",
    fieldReflection: "Reflection question (optional)",
    proposeSubmit: "Publish trial issue",
    cancel: "Cancel",
    proposeError: "Please complete the title, question, and both perspectives.",
    defaultReflection: "What is your strongest reason for your view?",
    resetConfirm: "Reset all trial data in this browser?",
    footerDisclaimer: "Trial MVP — not for real elections. Built to test the flow: brief, reflect, private vote, audit.",
  },
  th: {
    appName: "Informed Democracy",
    appTag: "MVP ทดลอง",
    navIssues: "ประเด็น",
    navPropose: "เสนอประเด็น",
    navInfo: "ข้อมูล",
    reset: "รีเซ็ตข้อมูลทดลอง",
    langSwitch: "EN",
    homeEyebrow: "MVP ทดลอง · เดโมในเครื่อง",
    homeTitle: "ใช้สิทธิใช้เสียงอย่างมั่นใจ อย่าให้ใครใช้เงินหรืออำนาจนำ",
    homeIntro: "การทดลองแนวคิด Informed Democracy ขนาดเล็ก: อ่านสรุปข้อมูลที่ยุติธรรม ครุ่นคิดกับประเด็น ลงคะแนนอย่างเป็นส่วนตัว และเปลี่ยนคะแนนใหม่ได้หากคิดทบทวนอีกครั้ง",
    demoNotice: "เดโมเท่านั้น — ข้อมูลอยู่ในเบราว์เซอร์นี้ การยืนยันตัวตน บัตรลงคะแนน และบันทึกตรวจสอบเป็นข้อมูลจำลอง ไม่ปลอดภัยพอสำหรับการเลือกตั้งจริง",
    issuesHeading: "ประเด็นที่เปิดลงคะแนน",
    proposeButton: "เสนอประเด็น",
    perspectivesCount: "{n} มุมมอง",
    ballotsCast: "ลงคะแนนแล้ว {n} ครั้ง",
    openIssue: "เปิดประเด็น",
    statusOpen: "เปิดให้ลงคะแนน",
    seededNote: "ประเด็นตั้งต้นเป็นตัวอย่างสมมติสำหรับการทดลอง",
    back: "← ประเด็นทั้งหมด",
    questionLabel: "คำถาม",
    briefsHeading: "สรุปข้อมูล",
    perspectiveFor: "สนับสนุน",
    perspectiveAgainst: "คัดค้าน",
    perspectiveOther: "มุมมอง",
    sourceLabel: "แหล่งที่มา",
    noSource: "ไม่ได้ระบุแหล่งที่มา",
    yourVoteHeading: "คะแนนของคุณ",
    yourVoteNone: "คุณยังไม่ได้ลงคะแนนในประเด็นนี้",
    yourVoteIs: "คะแนนล่าสุดที่บันทึกไว้: {choice}",
    receiptLabel: "รหัสยืนยัน: {code}",
    voteButton: "ลงคะแนนในประเด็นนี้",
    changeVoteButton: "เปลี่ยนคะแนนของฉัน",
    viewTally: "ไปที่ผลการนับคะแนน",
    tallyHeading: "ผลการนับคะแนน",
    validBallots: "บัตรที่ถือเป็นคะแนน: {n}",
    totalBallots: "บัตรที่ลงทั้งหมดรวมการเปลี่ยนคะแนน: {n}",
    auditHeading: "ร่องรอยการตรวจสอบ",
    verifyAudit: "ตรวจสอบร่องรอย",
    auditValid: "ห่วงโซ่การตรวจสอบถูกต้อง",
    auditInvalid: "พบความไม่สอดคล้องในห่วงโซ่การตรวจสอบ",
    auditEmpty: "ยังไม่มีการบันทึกบัตรลงคะแนน",
    auditSeq: "ลำดับ",
    auditEvent: "เหตุการณ์",
    auditBallotHash: "แฮชบัตร",
    auditTime: "เวลา",
    auditEventBallot: "บันทึกบัตรลงคะแนน",
    privacyNote: "ตัวเลือกจะแสดงเป็นยอดรวมแบบไม่ระบุตัวตนเท่านั้น ในระบบจริง สิทธิ ความลับของบัตร และการนับคะแนนต้องใช้ข้อมูลรับรองที่ไม่เชื่อมโยงตัวตนและวิทยาการเข้ารหัสที่ตรวจสอบได้",
    notesHeading: "บันทึกจากชุมชน",
    notesIntro: "ทุกคนเพิ่มบริบท หลักฐาน หรือการแก้ไขได้ บันทึกจะแสดงต่อสาธารณะข้างประเด็นนี้",
    notesEmpty: "ยังไม่มีบันทึกจากชุมชน เพิ่มบันทึกแรกได้เลย",
    noteAddHeading: "เพิ่มบันทึกจากชุมชน",
    noteBodyLabel: "เนื้อหา",
    noteBodyPlaceholder: "เพิ่มบริบท แหล่งอ้างอิง หรือการแก้ไข...",
    noteSourceLabel: "ลิงก์หรือแหล่งอ้างอิง (ไม่บังคับ)",
    noteSubmit: "เผยแพร่บันทึก",
    noteMissing: "กรุณาเขียนบันทึกก่อนเผยแพร่",
    notePosted: "เพิ่มบันทึกแล้ว",
    noteError: "บันทึกไม่สำเร็จ กรุณาลองใหม่",
    noteBadge: "บันทึกจากชุมชน",
    notFound: "ไม่พบประเด็นนี้",
    stepLabel: "ขั้นที่ {n} จาก 4",
    stepIdentity: "พิสูจน์สิทธิ",
    stepBrief: "อ่านสรุปข้อมูล",
    stepReflection: "ครุ่นคิด",
    stepBallot: "ลงคะแนน",
    backToIssue: "← กลับไปยังประเด็น",
    identityTitle: "พิสูจน์ว่าคุณมีสิทธิมีส่วนร่วม",
    identityBody: "การทดลองนี้ใช้ข้อมูลรับรองสาธิตในเบราว์เซอร์นี้เท่านั้น ไม่มีการเก็บเอกสารตัวตนจริง ระบบจริงจะใช้ข้อมูลรับรองสิทธิที่ไม่เชื่อมโยงตัวตน",
    identityButton: "ยืนยันในฐานะผู้มีส่วนร่วมจำลอง",
    identityDone: "ยืนยันผู้มีสิทธิแล้ว",
    identityPrivacy: "การตรวจสิทธิแยกออกจากเนื้อหาบัตรลงคะแนน",
    continueButton: "ดำเนินการต่อ",
    briefTitle: "มองเห็นโครงร่างของความเห็นต่าง",
    briefNote: "อ่านแต่ละมุมมองและแหล่งที่มาของมุมมองนั้น",
    briefContinue: "ฉันอ่านสรุปข้อมูลแล้ว",
    reflectionTitle: "ใช้เวลาครุ่นคิดกับคำถาม",
    reflectionBody: "คำถามเหล่านี้ไม่มีการให้คะแนนและไม่ถูกบันทึก อยู่ตรงนี้เพียงเพื่อช่วยให้คุณคิดถึงประเด็นและผู้ที่ได้รับผลกระทบ",
    reflectionPlaceholder: "เขียนสั้น ๆ...",
    reflectionHint: "เขียนอย่างน้อยสองสามคำ หรือข้ามขั้นตอนนี้",
    reflectionContinue: "ไปที่การลงคะแนน",
    reflectionSkip: "ข้ามการครุ่นคิดไว้ก่อน",
    ballotTitle: "ลงคะแนนอย่างเป็นส่วนตัว",
    ballotNote: "คุณเปลี่ยนคะแนนได้ระหว่างที่ยังเปิดลงคะแนน ระบบจะนับเฉพาะบัตรล่าสุดของคุณ",
    ballotFor: "สนับสนุน",
    ballotAgainst: "คัดค้าน",
    ballotAbstain: "งดออกเสียง",
    ballotSubmit: "ลงคะแนนอย่างเป็นส่วนตัว",
    ballotMissing: "กรุณาเลือกตัวเลือกก่อนลงคะแนน",
    receiptTitle: "บันทึกคะแนนแล้ว",
    receiptBody: "รหัสยืนยันพิสูจน์ว่าบัตรของคุณถูกบันทึกโดยไม่เปิดเผยว่าคุณเลือกอะไร",
    receiptRevoteNote: "เปลี่ยนใจหรือไม่ คุณแทนที่คะแนนนี้ได้ระหว่างที่ยังเปิดลงคะแนน ระบบนับเฉพาะบัตรล่าสุดของคุณ",
    receiptChange: "เปลี่ยนคะแนนของฉัน",
    receiptBack: "กลับไปยังประเด็น",
    proposeTitle: "เสนอประเด็น",
    proposeIntro: "ทุกคนในชุมชนเสนอประเด็นได้ ระบุคำถามที่ชัดเจน อย่างน้อยสองมุมมอง และแหล่งที่มาถ้ามี",
    fieldTitle: "ชื่อประเด็น",
    fieldQuestion: "คำถามที่นำไปลงคะแนน",
    fieldFor: "มุมมองฝ่ายสนับสนุน",
    fieldAgainst: "มุมมองฝ่ายคัดค้าน",
    fieldSourceFor: "แหล่งที่มาของฝ่ายสนับสนุน (ไม่บังคับ)",
    fieldSourceAgainst: "แหล่งที่มาของฝ่ายคัดค้าน (ไม่บังคับ)",
    fieldReflection: "คำถามเพื่อการครุ่นคิด (ไม่บังคับ)",
    proposeSubmit: "เผยแพร่ประเด็นทดลอง",
    cancel: "ยกเลิก",
    proposeError: "กรุณากรอกชื่อ คำถาม และมุมมองทั้งสองฝ่ายให้ครบ",
    defaultReflection: "เหตุผลที่แข็งแรงที่สุดของมุมมองคุณคืออะไร",
    resetConfirm: "รีเซ็ตข้อมูลการทดลองทั้งหมดในเบราว์เซอร์นี้หรือไม่",
    footerDisclaimer: "MVP ทดลอง — ไม่ใช้กับการเลือกตั้งจริง สร้างขึ้นเพื่อทดสอบขั้นตอน: สรุปข้อมูล ครุ่นคิด ลงคะแนนอย่างเป็นส่วนตัว และตรวจสอบ",
  },
};

const INFO_COPY = {
  en: {
    eyebrow: "About the trial",
    title: "A clearer way to decide together",
    intro:
      "Informed Democracy is an idea for making online voting more thoughtful: read balanced perspectives, see what the community adds, reflect on the issue, and cast a private vote you can change. This site is a small trial of that flow.",
    steps: [
      {
        title: "Open an issue",
        body: "Anyone in the community can propose an issue with a clear question and at least two perspectives.",
      },
      {
        title: "Read and add context",
        body: "Briefs show multiple perspectives and sources. Community notes let anyone add evidence, context, or a correction.",
      },
      {
        title: "Reflect",
        body: "A short, gentle reflection step helps the voter think about the issue and its stakes. It is not graded or stored.",
      },
      {
        title: "Vote privately",
        body: "The voter casts one private ballot. In this trial each browser acts as one demo participant.",
      },
      {
        title: "Change your mind, then verify",
        body: "While voting is open, a voter can re-vote; only the latest ballot counts. The tally is accompanied by a tamper-evident audit trail.",
      },
    ],
    notesTitle: "Community notes",
    notesBody:
      "Community notes are shared through the local server, so everyone using this trial sees the same notes. In a real system, notes would need moderation, disclosure, rate limits, and a process for disputed corrections.",
    whyTitle: "Why vote changing?",
    whyBody:
      "Estonia has allowed online voters to re-vote during the voting period, with only the last ballot counted, and a paper ballot overrides an earlier online vote. It gives voters a safe way to correct a mistake or respond to pressure. It helps, but it is not a complete defence against coercion.",
    realTitle: "What a real system would need",
    realBody:
      "Unlinkable eligibility credentials, receipt-free secret ballots, independent audits, neutral governance for briefs and notes, accessibility, and legal oversight.",
    limitsTitle: "What is simulated in this trial",
    limits: [
      "Identity is a local demo credential — no documents are collected.",
      "Ballots, proposals, and tally data stay in this browser's localStorage.",
      "Privacy and audit checks are simplified demonstrations, not secure election cryptography.",
      "There is no real eligibility registry, coercion resistance, or independent oversight yet.",
    ],
    linksTitle: "Read the design notes",
    links: [
      {
        label: "Critique and refinement (English)",
        href: "https://github.com/tkiatbanlue/informed-democracy/blob/main/docs/CRITIQUE-AND-REFINEMENT.md",
      },
      {
        label: "Critique and refinement (Thai)",
        href: "https://github.com/tkiatbanlue/informed-democracy/blob/main/docs/CRITIQUE-AND-REFINEMENT.th.md",
      },
      {
        label: "Repository on GitHub",
        href: "https://github.com/tkiatbanlue/informed-democracy",
      },
    ],
    back: "← Back to issues",
  },
  th: {
    eyebrow: "เกี่ยวกับการทดลอง",
    title: "วิธีตัดสินใจร่วมกันที่ชัดเจนขึ้น",
    intro:
      "Informed Democracy คือแนวคิดเพื่อทำให้การลงคะแนนออนไลน์รอบคอบขึ้น: อ่านมุมมองที่สมดุล ดูสิ่งที่ชุมชนเพิ่มเข้ามา ครุ่นคิดกับประเด็น และลงคะแนนอย่างเป็นส่วนตัวที่เปลี่ยนได้ เว็บนี้คือการทดลองขั้นตอนนั้นในขนาดเล็ก",
    steps: [
      {
        title: "เปิดประเด็น",
        body: "ทุกคนในชุมชนเสนอประเด็นได้ พร้อมคำถามที่ชัดเจนและอย่างน้อยสองมุมมอง",
      },
      {
        title: "อ่านและเพิ่มบริบท",
        body: "สรุปข้อมูลแสดงหลายมุมมองและแหล่งที่มา บันทึกจากชุมชนเปิดให้ทุกคนเพิ่มหลักฐาน บริบท หรือการแก้ไข",
      },
      {
        title: "ครุ่นคิด",
        body: "ขั้นตอนครุ่นคิดสั้น ๆ อย่างอ่อนโยนช่วยให้ผู้ลงคะแนนคิดถึงประเด็นและผลกระทบ ไม่มีการให้คะแนนหรือบันทึกคำตอบ",
      },
      {
        title: "ลงคะแนนอย่างเป็นส่วนตัว",
        body: "ผู้ลงคะแนนลงคะแนนครั้งละหนึ่งบัตร ในการทดลองนี้แต่ละเบราว์เซอร์ทำหน้าที่เป็นผู้มีส่วนร่วมจำลองหนึ่งคน",
      },
      {
        title: "เปลี่ยนใจได้ แล้วตรวจสอบได้",
        body: "ระหว่างที่ยังเปิดลงคะแนน ผู้ลงคะแนนเปลี่ยนคะแนนได้ ระบบนับเฉพาะบัตรล่าสุด พร้อมร่องรอยการตรวจสอบที่ตรวจจับการแก้ไขได้",
      },
    ],
    notesTitle: "บันทึกจากชุมชน",
    notesBody:
      "บันทึกจากชุมชนถูกแชร์ผ่านเซิร์ฟเวอร์ในเครื่อง ทุกคนที่ใช้การทดลองนี้จึงเห็นบันทึกเดียวกัน ในระบบจริง บันทึกต้องมีกระบวนการกลั่นกรอง การเปิดเผยตัวตนหรือแหล่งทุน การจำกัดอัตราการโพสต์ และขั้นตอนจัดการข้อโต้แย้ง",
    whyTitle: "ทำไมจึงเปลี่ยนคะแนนได้",
    whyBody:
      "เอสโตเนียอนุญาตให้ผู้ลงคะแนนออนไลน์ลงคะแนนใหม่ได้ในช่วงเวลาลงคะแนน โดยนับเฉพาะบัตรสุดท้าย และบัตรกระดาษสามารถแทนที่คะแนนออนไลน์ก่อนหน้าได้ ช่วยให้ผู้ลงคะแนนแก้ไขข้อผิดพลาดหรือตอบสนองต่อแรงกดดันได้อย่างปลอดภัย แต่ยังไม่ใช่การป้องกันการบังคับขู่เข็ญอย่างสมบูรณ์",
    realTitle: "ระบบจริงต้องมีอะไรบ้าง",
    realBody:
      "ข้อมูลรับรองสิทธิที่ไม่เชื่อมโยงตัวตน บัตรลงคะแนนลับที่ไม่มีหลักฐานให้ซื้อเสียง การตรวจสอบอิสระ ธรรมาภิบาลของสรุปข้อมูลและบันทึกที่เป็นกลาง การเข้าถึงสำหรับทุกคน และการกำกับดูแลทางกฎหมาย",
    limitsTitle: "สิ่งที่จำลองในการทดลองนี้",
    limits: [
      "ตัวตนเป็นข้อมูลรับรองสาธิตในเครื่อง ไม่มีการเก็บเอกสารจริง",
      "บัตรลงคะแนน ข้อเสนอ และผลการนับอยู่ใน localStorage ของเบราว์เซอร์นี้",
      "ความเป็นส่วนตัวและการตรวจสอบเป็นเพียงการสาธิต ไม่ใช่วิทยาการเข้ารหัสการเลือกตั้งที่ปลอดภัย",
      "ยังไม่มีทะเบียนสิทธิจริง การต้านการบังคับขู่เข็ญ หรือการกำกับดูแลอิสระ",
    ],
    linksTitle: "อ่านบันทึกการออกแบบ",
    links: [
      {
        label: "บทวิเคราะห์และข้อเสนอปรับปรุง (อังกฤษ)",
        href: "https://github.com/tkiatbanlue/informed-democracy/blob/main/docs/CRITIQUE-AND-REFINEMENT.md",
      },
      {
        label: "บทวิเคราะห์และข้อเสนอปรับปรุง (ไทย)",
        href: "https://github.com/tkiatbanlue/informed-democracy/blob/main/docs/CRITIQUE-AND-REFINEMENT.th.md",
      },
      {
        label: "หน้า repository บน GitHub",
        href: "https://github.com/tkiatbanlue/informed-democracy",
      },
    ],
    back: "← กลับไปยังประเด็น",
  },
};

const EXPLAINER_COPY = {
  en: {
    eyebrow: "Explainers",
    title: "Democracy is the least bad — and voting is still stuck in the past",
    intro:
      "Two ideas sit behind this project: democracy is imperfect, yet better than the alternatives; and the way we vote has not kept pace with the world around us. Here is the short version, with sources.",
    quote:
      "Many forms of Government have been tried, and will be tried in this world of sin and woe. No one pretends that democracy is perfect or all-wise. Indeed, it has been said that democracy is the worst form of Government except all those other forms that have been tried from time to time.",
    quoteAttribution: "Winston Churchill, House of Commons, 11 November 1947",
    quoteNote:
      "Churchill was repeating a saying already in circulation — and making a comparative argument, not claiming democracy is perfect.",
    democracyTitle: "Democracy is the least bad system",
    democracyIntro:
      "Not because it guarantees good decisions, but because it gives people a non-violent way to correct bad ones.",
    democracyPoints: [
      {
        title: "It can correct mistakes",
        body: "Competitive elections, opposition, and a free press create pressure to fix failing policies — and a peaceful way to replace leaders who do not.",
      },
      {
        title: "It creates accountability",
        body: "Amartya Sen argued that no substantial famine has occurred in an independent democracy with a relatively free press: public criticism makes neglect politically costly. Later scholars debate how strong that link is, but the accountability mechanism is real.",
      },
      {
        title: "It is a floor, not a ceiling",
        body: "Democracy needs rights, rule of law, independent courts, free information, and fair institutions. A vote without those is just a ritual. That is why improving the voting process matters.",
      },
    ],
    votingTitle: "Voting is still stuck in the past",
    votingIntro:
      "Compare the basic voter experience with how we work, bank, and communicate:",
    timeline: [
      {
        year: "Ancient Athens",
        text: "Citizens gathered in person and voted by show of hands; jurors used pebbles.",
      },
      {
        year: "1800s",
        text: "Paper ballots became standard in many places, replacing voice votes.",
      },
      {
        year: "1890s",
        text: "Mechanical lever voting machines appeared in the United States.",
      },
      {
        year: "1960s",
        text: "Punch-card systems moved vote counting onto computers.",
      },
      {
        year: "Today",
        text: "In much of the world, voting still means paper, a fixed polling day, long queues, and a one-shot decision — though some places, like Estonia, have offered online voting since 2005.",
      },
    ],
    votingOutro:
      "Technology changed the tools of counting, but the voter's experience and the quality of deliberation changed far less. And simply putting an X on a phone screen is not enough: online voting raises hard questions about secrecy, coercion, accessibility, and verifiability.",
    modernTitle: "What “not stuck in the past” would mean",
    modernPoints: [
      {
        title: "Trustworthy digital voting",
        body: "Eligibility proofs that cannot be linked to a ballot, receipt-free secret ballots, public verification, and independent audits.",
      },
      {
        title: "A better information diet",
        body: "Multiple briefs, sources, community notes, and a gentle reflection step instead of a slogan and a single click.",
      },
      {
        title: "The right to think again",
        body: "A revote window where only the latest ballot counts, as in Estonia, so mistakes and pressure can be corrected.",
      },
      {
        title: "A vote you can check",
        body: "A receipt or verification path for the voter, without letting anyone else prove how they voted.",
      },
    ],
    disclaimer:
      "This trial is a sketch of that future, not a finished election system.",
    sourcesTitle: "Sources and further reading",
    sources: [
      {
        label: "UK Parliament, Hansard: Parliament Bill, 11 November 1947",
        href: "https://api.parliament.uk/historic-hansard/commons/1947/nov/11/parliament-bill",
      },
      {
        label: "International Churchill Society: The Worst Form of Government",
        href: "https://winstonchurchill.org/resources/quotes/the-worst-form-of-government",
      },
      {
        label: "Amartya Sen, Democracy as a Universal Value (Journal of Democracy, 1999)",
        href: "https://www.journalofdemocracy.org/articles/democracy-as-a-universal-value",
      },
      {
        label: "MIT Election Lab: Voting technology",
        href: "https://electionlab.mit.edu/research/voting-technology",
      },
      {
        label: "Estonian State Electoral Office: Introduction to i-voting",
        href: "https://www.valimised.ee/en/internet-voting/more-about-i-voting/introduction-i-voting",
      },
    ],
    back: "← Back to issues",
  },
  th: {
    eyebrow: "คำอธิบาย",
    title: "ประชาธิปไตยเป็นระบบที่แย่น้อยที่สุด — และวิธีลงคะแนนของเรายังติดอยู่ในอดีต",
    intro:
      "สองแนวคิดที่อยู่เบื้องหลังโครงการนี้: ประชาธิปไตยไม่สมบูรณ์แบบ แต่ดีกว่าทางเลือกอื่น และวิธีการลงคะแนนของเรายังตามโลก вокругตัวไม่ทัน นี่คือคำอธิบายสั้น ๆ พร้อมแหล่งอ้างอิง",
    quote:
      "มีการลองการปกครองหลายรูปแบบแล้ว และจะมีการลองกันต่อไปในโลกที่เต็มไปด้วยความผิดพลาดและความทุกข์ ไม่มีใครกล่าวอ้างว่าประชาธิปไตยสมบูรณ์แบบหรือรอบรู้ทุกอย่าง แท้จริงแล้วมีคำกล่าวว่า ประชาธิปไตยเป็นรูปแบบการปกครองที่แย่ที่สุด ยกเว้นรูปแบบอื่น ๆ ทั้งหมดที่เคยถูกนำมาใช้",
    quoteAttribution: "วินสตัน เชอร์ชิลล์ สภาสามัญ 11 พฤศจิกายน 1947",
    quoteNote:
      "เชอร์ชิลล์กำลังกล่าวซ้ำคำพูดที่มีอยู่ก่อนแล้ว และเป็นการเปรียบเทียบ ไม่ได้อ้างว่าประชาธิปไตยสมบูรณ์แบบ",
    democracyTitle: "ประชาธิปไตยเป็นระบบที่แย่น้อยที่สุด",
    democracyIntro:
      "ไม่ใช่เพราะรับประกันการตัดสินใจที่ดี แต่เพราะเปิดทางให้ผู้คนแก้ไขการตัดสินใจที่ผิดพลาดได้โดยไม่ต้องใช้ความรุนแรง",
    democracyPoints: [
      {
        title: "แก้ไขข้อผิดพลาดได้",
        body: "การเลือกตั้งที่มีการแข่งขัน ฝ่ายค้าน และสื่อเสรี สร้างแรงกดดันให้แก้ไขนโยบายที่ล้มเหลว และเปิดทางสันติในการเปลี่ยนผู้นำที่ไม่ทำหน้าที่",
      },
      {
        title: "สร้างความรับผิดชอบ",
        body: "อมาร์ตยา เซ็น โต้แย้งว่าไม่เคยมีการขาดแคลนอาหารครั้งใหญ่ในประชาธิปไตยที่เป็นอิสระซึ่งมีสื่อเสรีพอสมควร เพราะเสียงวิพากษ์วิจารณ์ทำให้การเพิกเฉยมีราคาทางการเมือง ต่อมานักวิชาการถกเถียงว่าความเชื่อมโยงนี้แข็งแรงเพียงใด แต่กลไกความรับผิดชอบนั้นมีอยู่จริง",
      },
      {
        title: "เป็นพื้นขั้นต่ำ ไม่ใช่เพดาน",
        body: "ประชาธิปไตยต้องมีสิทธิ นิติรัฐ ศาลอิสระ ข้อมูลเสรี และสถาบันที่ยุติธรรม การลงคะแนนโดยไม่มีสิ่งเหล่านี้เป็นเพียงพิธีกรรม นั่นจึงเป็นเหตุผลสำคัญของการปรับปรุงกระบวนการลงคะแนน",
      },
    ],
    votingTitle: "การลงคะแนนยังติดอยู่ในอดีต",
    votingIntro:
      "ลองเปรียบเทียบประสบการณ์พื้นฐานของผู้ลงคะแนนกับวิธีที่เราทำงาน จ่ายเงิน และสื่อสารกัน:",
    timeline: [
      {
        year: "เอเธนส์โบราณ",
        text: "พลเมืองรวมตัวกันด้วยตนเองและลงคะแนนด้วยการยกมือ ลูกขุนใช้ก้อนหินกรวด",
      },
      {
        year: "คริสต์ศตวรรษที่ 19",
        text: "บัตรกระดาษกลายเป็นมาตรฐานในหลายพื้นที่ แทนการลงคะแนนด้วยวาจา",
      },
      {
        year: "ทศวรรษ 1890",
        text: "เครื่องลงคะแนนแบบก้านโยกกลไกเริ่มใช้ในสหรัฐอเมริกา",
      },
      {
        year: "ทศวรรษ 1960",
        text: "ระบบบัตรเจาะรูย้ายการนับคะแนนไปสู่คอมพิวเตอร์",
      },
      {
        year: "ปัจจุบัน",
        text: "ในหลายประเทศ การลงคะแนนยังหมายถึงกระดาษ วันเลือกตั้งที่กำหนดตายตัว คิวยาว และการตัดสินใจเพียงครั้งเดียว แม้บางแห่งอย่างเอสโตเนียจะเปิดลงคะแนนออนไลน์มาตั้งแต่ปี 2005",
      },
    ],
    votingOutro:
      "เทคโนโลยีเปลี่ยนเครื่องมือในการนับคะแนน แต่ประสบการณ์ของผู้ลงคะแนนและคุณภาพของการถกเถียงเปลี่ยนไปน้อยกว่ามาก และเพียงแค่เอาเครื่องหมายกากบาทไปไว้บนหน้าจอมือถือก็ยังไม่พอ การลงคะแนนออนไลน์ยังมีคำถามยากเรื่องความลับ การบังคับขู่เข็ญ การเข้าถึง และการตรวจสอบได้",
    modernTitle: "“ไม่ติดอยู่ในอดีต” หมายถึงอะไร",
    modernPoints: [
      {
        title: "การลงคะแนนดิจิทัลที่เชื่อถือได้",
        body: "การพิสูจน์สิทธิที่ไม่เชื่อมโยงกับบัตรลงคะแนน บัตรลับที่ไม่มีหลักฐานให้ซื้อเสียง การตรวจสอบสาธารณะ และการตรวจสอบอิสระ",
      },
      {
        title: "อาหารข้อมูลที่ดีขึ้น",
        body: "สรุปหลายฉบับ แหล่งที่มา บันทึกจากชุมชน และขั้นตอนการครุ่นคิดอย่างอ่อนโยน แทนสโลแกนกับการคลิกเพียงครั้งเดียว",
      },
      {
        title: "สิทธิที่จะคิดอีกครั้ง",
        body: "ช่วงเวลาลงคะแนนใหม่ที่ระบบนับเฉพาะบัตรล่าสุด ดังเช่นในเอสโตเนีย เพื่อให้แก้ไขข้อผิดพลาดและแรงกดดันได้",
      },
      {
        title: "คะแนนที่ตรวจสอบได้",
        body: "รหัสยืนยันหรือช่องทางตรวจสอบสำหรับผู้ลงคะแนน โดยคนอื่นพิสูจน์ไม่ได้ว่าลงคะแนนอะไร",
      },
    ],
    disclaimer:
      "การทดลองนี้เป็นเพียงร่างภาพของอนาคตนั้น ไม่ใช่ระบบเลือกตั้งที่สมบูรณ์",
    sourcesTitle: "แหล่งอ้างอิงและอ่านเพิ่มเติม",
    sources: [
      {
        label: "รัฐสภาอังกฤษ, Hansard: Parliament Bill, 11 พฤศจิกายน 1947",
        href: "https://api.parliament.uk/historic-hansard/commons/1947/nov/11/parliament-bill",
      },
      {
        label: "International Churchill Society: The Worst Form of Government",
        href: "https://winstonchurchill.org/resources/quotes/the-worst-form-of-government",
      },
      {
        label: "Amartya Sen, Democracy as a Universal Value (Journal of Democracy, 1999)",
        href: "https://www.journalofdemocracy.org/articles/democracy-as-a-universal-value",
      },
      {
        label: "MIT Election Lab: Voting technology",
        href: "https://electionlab.mit.edu/research/voting-technology",
      },
      {
        label: "สำนักงานคณะกรรมการการเลือกตั้งเอสโตเนีย: Introduction to i-voting",
        href: "https://www.valimised.ee/en/internet-voting/more-about-i-voting/introduction-i-voting",
      },
    ],
    back: "← กลับไปยังประเด็น",
  },
};

function t(key, vars = {}) {
  let text = STRINGS[state.locale]?.[key] ?? STRINGS.en[key] ?? key;
  for (const [name, value] of Object.entries(vars)) {
    text = text.replaceAll(`{${name}}`, String(value));
  }
  return text;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

function localize(value, locale = state.locale) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value[locale] ?? value.en ?? Object.values(value)[0] ?? "";
  }
  return value ?? "";
}

function localizeList(value, locale = state.locale) {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") {
    return value[locale] ?? value.en ?? [];
  }
  return [];
}

function createDefaultState() {
  return {
    version: 1,
    locale: "en",
    voterSecret: randomId(),
    proposals: structuredClone(seedIssues),
    ballots: [],
    auditLog: [],
  };
}

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (parsed?.version === 1 && Array.isArray(parsed.proposals)) {
      parsed.ballots ??= [];
      parsed.auditLog ??= [];
      parsed.voterSecret ??= randomId();
      parsed.locale = parsed.locale === "th" ? "th" : "en";
      return parsed;
    }
  } catch {
    // Ignore corrupted or missing state and start fresh.
  }
  const fresh = createDefaultState();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function parseRoute() {
  const raw = location.hash.replace(/^#/, "") || "/";
  const parts = raw.split("/").filter(Boolean);
  if (parts[0] === "propose") return { name: "propose" };
  if (parts[0] === "info" || parts[0] === "explainers") return { name: "info" };
  if (parts[0] === "issue" && parts[1]) {
    const issueId = decodeURIComponent(parts[1]);
    if (parts[2] === "vote") return { name: "vote", issueId };
    return { name: "issue", issueId };
  }
  return { name: "home" };
}

function findIssue(issueId) {
  return state.proposals.find((issue) => issue.id === issueId);
}

function choiceLabel(choice) {
  const keys = {
    for: "ballotFor",
    against: "ballotAgainst",
    abstain: "ballotAbstain",
  };
  return t(keys[choice] ?? "ballotAbstain");
}

function formatTime(isoString) {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat(state.locale === "th" ? "th-TH" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function localNotesKey(issueId) {
  return `informed-democracy-notes-${issueId}`;
}

function getLocalNotes(issueId) {
  try {
    const parsed = JSON.parse(localStorage.getItem(localNotesKey(issueId)));
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fall through to seeded notes.
  }
  return structuredClone(
    seedCommunityNotes.filter((note) => note.issueId === issueId),
  );
}

function setLocalNotes(issueId, notes) {
  localStorage.setItem(localNotesKey(issueId), JSON.stringify(notes));
}

async function loadCommunityNotes(issueId) {
  try {
    const response = await fetch(
      `/api/issues/${encodeURIComponent(issueId)}/notes`,
      { cache: "no-store" },
    );
    if (!response.ok) throw new Error("note API unavailable");
    const data = await response.json();
    return Array.isArray(data.notes) ? data.notes : [];
  } catch {
    return getLocalNotes(issueId);
  }
}

async function postCommunityNote(issueId, body, source) {
  try {
    const response = await fetch(
      `/api/issues/${encodeURIComponent(issueId)}/notes`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body, source }),
      },
    );
    if (!response.ok) throw new Error("note API rejected the request");
    const data = await response.json();
    return data.note;
  } catch {
    const note = {
      id: `note-${randomId()}`,
      issueId,
      body,
      source,
      createdAt: new Date().toISOString(),
    };
    const notes = getLocalNotes(issueId);
    notes.push(note);
    setLocalNotes(issueId, notes);
    return note;
  }
}

function renderSourceLine(source) {
  const text = String(source ?? "").trim();
  if (!text) return "";
  let inner = escapeHtml(text);
  if (/^https?:\/\//i.test(text)) {
    try {
      const url = new URL(text);
      if (url.protocol === "http:" || url.protocol === "https:") {
        inner = `<a href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(text)}</a>`;
      }
    } catch {
      // Keep plain text if the URL is malformed.
    }
  }
  return `<p class="source"><strong>${escapeHtml(t("sourceLabel"))}:</strong> ${inner}</p>`;
}

function perspectiveLabel(stance) {
  if (stance === "for") return t("perspectiveFor");
  if (stance === "against") return t("perspectiveAgainst");
  return t("perspectiveOther");
}

function perspectivesHtml(issue) {
  return issue.perspectives
    .map((perspective) => {
      const body = escapeHtml(localize(perspective.body));
      const rawSource = localize(perspective.source);
      const source = rawSource
        ? `<p class="source"><strong>${escapeHtml(t("sourceLabel"))}:</strong> ${escapeHtml(rawSource)}</p>`
        : `<p class="source muted">${escapeHtml(t("noSource"))}</p>`;
      const stanceClass = perspective.stance === "for" ? "for" : perspective.stance === "against" ? "against" : "other";
      return `
        <article class="perspective-card ${stanceClass}">
          <span class="stance-badge">${escapeHtml(perspectiveLabel(perspective.stance))}</span>
          <p>${body}</p>
          ${source}
        </article>
      `;
    })
    .join("");
}

function renderHeader() {
  return `
    <header class="site-header">
      <a class="brand" href="#/">
        <span class="brand-mark" aria-hidden="true">ID</span>
        <span>
          <span class="brand-name">${escapeHtml(t("appName"))}</span>
          <span class="brand-tag">${escapeHtml(t("appTag"))}</span>
        </span>
      </a>
      <nav class="site-nav" aria-label="Main">
        <a href="#/">${escapeHtml(t("navIssues"))}</a>
        <a href="#/propose">${escapeHtml(t("navPropose"))}</a>
        <a href="#/info">${escapeHtml(t("navInfo"))}</a>
        <button type="button" class="ghost-button" data-action="toggle-locale">${escapeHtml(t("langSwitch"))}</button>
        <button type="button" class="ghost-button" data-action="reset-demo">${escapeHtml(t("reset"))}</button>
      </nav>
    </header>
  `;
}

function renderFooter() {
  return `
    <footer class="site-footer">
      <p>${escapeHtml(t("footerDisclaimer"))}</p>
    </footer>
  `;
}

function renderHome() {
  const cards = state.proposals
    .map((issue) => {
      const ballotCount = state.ballots.filter((ballot) => ballot.issueId === issue.id).length;
      return `
        <article class="issue-card">
          <div class="card-topline">
            <span class="status-badge">${escapeHtml(t("statusOpen"))}</span>
            <span class="meta-chip">${escapeHtml(t("perspectivesCount", { n: issue.perspectives.length }))}</span>
            <span class="meta-chip">${escapeHtml(t("ballotsCast", { n: ballotCount }))}</span>
          </div>
          <h3>${escapeHtml(localize(issue.title))}</h3>
          <p>${escapeHtml(localize(issue.question))}</p>
          <a class="card-link" href="#/issue/${encodeURIComponent(issue.id)}">${escapeHtml(t("openIssue"))} →</a>
        </article>
      `;
    })
    .join("");

  return `
    <section class="hero hero-with-columns">
      <img class="hero-column" src="./column.svg" alt="" aria-hidden="true" />
      <div class="hero-copy">
        <p class="eyebrow">${escapeHtml(t("homeEyebrow"))}</p>
        <h2>${escapeHtml(t("homeTitle"))}</h2>
        <p class="lede">${escapeHtml(t("homeIntro"))}</p>
        <div class="button-row">
          <a class="primary-button" href="#/propose">${escapeHtml(t("proposeButton"))}</a>
          <a class="secondary-button" href="#/issue/${encodeURIComponent(state.proposals[0]?.id ?? "")}">${escapeHtml(t("openIssue"))}</a>
        </div>
      </div>
      <img class="hero-column" src="./column.svg" alt="" aria-hidden="true" />
    </section>
    <div class="notice" role="note">${escapeHtml(t("demoNotice"))}</div>
    <section>
      <div class="section-heading">
        <h2>${escapeHtml(t("issuesHeading"))}</h2>
        <p class="muted small">${escapeHtml(t("seededNote"))}</p>
      </div>
      <div class="issue-grid">${cards}</div>
    </section>
  `;
}

async function renderIssue(issueId) {
  const issue = findIssue(issueId);
  if (!issue) {
    return `<section class="empty-state"><h2>${escapeHtml(t("notFound"))}</h2><a class="secondary-button" href="#/">${escapeHtml(t("back"))}</a></section>`;
  }

  const [nullifier, notes] = await Promise.all([
    deriveNullifier(state.voterSecret, issue.id),
    loadCommunityNotes(issue.id),
  ]);
  const myBallot = findLatestBallotForVoter(state.ballots, issue.id, nullifier);
  const tally = tallyIssue(state.ballots, issue.id);
  const auditEntries = state.auditLog.filter((entry) => entry.issueId === issue.id);
  const auditResult = ui.auditResult?.issueId === issue.id ? ui.auditResult : null;
  const noteDraft = ui.noteDraft?.issueId === issue.id ? ui.noteDraft : {};
  const noteFeedback =
    ui.noteFeedback?.issueId === issue.id ? ui.noteFeedback : null;

  const sortedNotes = [...notes].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  );
  const noteCards = sortedNotes
    .map(
      (note) => `
        <article class="note-card">
          <div class="note-topline">
            <span class="note-badge">${escapeHtml(t("noteBadge"))}</span>
            <time class="muted small" datetime="${escapeHtml(note.createdAt)}">${escapeHtml(formatTime(note.createdAt))}</time>
          </div>
          <p>${escapeHtml(localize(note.body))}</p>
          ${renderSourceLine(localize(note.source))}
        </article>
      `,
    )
    .join("");

  const noteFeedbackHtml = noteFeedback
    ? `<p class="${noteFeedback.kind === "success" ? "form-success" : "form-error"}">${escapeHtml(t(noteFeedback.key))}</p>`
    : "";

  const votePanel = myBallot
    ? `
      <p class="recorded-vote">${escapeHtml(t("yourVoteIs", { choice: choiceLabel(myBallot.choice) }))}</p>
      <p class="receipt-line">${escapeHtml(t("receiptLabel", { code: myBallot.hash.slice(0, 12).toUpperCase() }))}</p>
      <button type="button" class="secondary-button" data-action="start-vote" data-issue-id="${escapeHtml(issue.id)}" data-step="4">${escapeHtml(t("changeVoteButton"))}</button>
    `
    : `
      <p class="muted">${escapeHtml(t("yourVoteNone"))}</p>
      <button type="button" class="primary-button" data-action="start-vote" data-issue-id="${escapeHtml(issue.id)}" data-step="1">${escapeHtml(t("voteButton"))}</button>
    `;

  const maxCount = Math.max(1, tally.totalValid);
  const tallyRows = Object.entries(tally.counts)
    .map(([choice, count]) => {
      const width = Math.round((count / maxCount) * 100);
      return `
        <div class="tally-row">
          <div class="tally-label"><span>${escapeHtml(choiceLabel(choice))}</span><strong>${count}</strong></div>
          <div class="bar-track" aria-hidden="true"><span class="bar-fill ${choice}" style="width:${width}%"></span></div>
        </div>
      `;
    })
    .join("");

  const auditRows = auditEntries
    .map(
      (entry) => `
        <tr>
          <td>${entry.seq}</td>
          <td>${escapeHtml(t("auditEventBallot"))}</td>
          <td><code title="${escapeHtml(entry.hash)}">${escapeHtml(entry.hash.slice(0, 16))}…</code></td>
          <td>${escapeHtml(formatTime(entry.timestamp))}</td>
        </tr>
      `,
    )
    .join("");

  const auditMessage = auditResult
    ? `<p class="audit-result ${auditResult.ok ? "ok" : "bad"}">${escapeHtml(auditResult.ok ? t("auditValid") : t("auditInvalid"))}</p>`
    : "";

  return `
    <a class="back-link" href="#/">${escapeHtml(t("back"))}</a>
    <section class="issue-header">
      <span class="status-badge">${escapeHtml(t("statusOpen"))}</span>
      <h2>${escapeHtml(localize(issue.title))}</h2>
      <p class="lede">${escapeHtml(localize(issue.question))}</p>
    </section>

    <div class="two-column">
      <div>
        <section class="panel">
          <h3>${escapeHtml(t("briefsHeading"))}</h3>
          <div class="perspective-list">${perspectivesHtml(issue)}</div>
        </section>
        <section class="panel notes-panel" id="notes">
          <div class="panel-title-row">
            <h3>${escapeHtml(t("notesHeading"))}</h3>
            <span class="meta-chip">${notes.length}</span>
          </div>
          <p class="muted small">${escapeHtml(t("notesIntro"))}</p>
          <div class="notes-list">
            ${noteCards || `<p class="muted small notes-empty">${escapeHtml(t("notesEmpty"))}</p>`}
          </div>
          <form id="note-form" class="note-form" data-issue-id="${escapeHtml(issue.id)}">
            <h4>${escapeHtml(t("noteAddHeading"))}</h4>
            <label class="field">
              <span>${escapeHtml(t("noteBodyLabel"))}</span>
              <textarea name="noteBody" rows="3" maxlength="1000" placeholder="${escapeHtml(t("noteBodyPlaceholder"))}">${escapeHtml(noteDraft.body ?? "")}</textarea>
            </label>
            <label class="field">
              <span>${escapeHtml(t("noteSourceLabel"))}</span>
              <input name="noteSource" maxlength="500" value="${escapeHtml(noteDraft.source ?? "")}" />
            </label>
            ${noteFeedbackHtml}
            <button type="submit" class="secondary-button small-button">${escapeHtml(t("noteSubmit"))}</button>
          </form>
        </section>
      </div>
      <aside class="sidebar">
        <section class="panel vote-panel">
          <h3>${escapeHtml(t("yourVoteHeading"))}</h3>
          ${votePanel}
        </section>
        <section class="panel tally-panel" id="tally">
          <h3>${escapeHtml(t("tallyHeading"))}</h3>
          ${tallyRows}
          <div class="tally-meta">
            <p>${escapeHtml(t("validBallots", { n: tally.totalValid }))}</p>
            <p>${escapeHtml(t("totalBallots", { n: tally.totalBallots }))}</p>
          </div>
          <h4>${escapeHtml(t("auditHeading"))}</h4>
          ${auditEntries.length ? `
            <div class="table-wrap">
              <table class="audit-table">
                <thead>
                  <tr>
                    <th>${escapeHtml(t("auditSeq"))}</th>
                    <th>${escapeHtml(t("auditEvent"))}</th>
                    <th>${escapeHtml(t("auditBallotHash"))}</th>
                    <th>${escapeHtml(t("auditTime"))}</th>
                  </tr>
                </thead>
                <tbody>${auditRows}</tbody>
              </table>
            </div>
          ` : `<p class="muted small">${escapeHtml(t("auditEmpty"))}</p>`}
          <div class="button-row">
            <button type="button" class="secondary-button small-button" data-action="verify-audit" data-issue-id="${escapeHtml(issue.id)}">${escapeHtml(t("verifyAudit"))}</button>
          </div>
          ${auditMessage}
        </section>
        <p class="privacy-note">${escapeHtml(t("privacyNote"))}</p>
      </aside>
    </div>
  `;
}

function renderSteps(currentStep) {
  const steps = ["stepIdentity", "stepBrief", "stepReflection", "stepBallot"];
  return `
    <ol class="steps" aria-label="${escapeHtml(t("stepLabel", { n: currentStep }))}">
      ${steps
        .map(
          (key, index) => `
            <li class="${index + 1 === currentStep ? "active" : index + 1 < currentStep ? "done" : ""}">
              <span class="step-number">${index + 1}</span>
              <span>${escapeHtml(t(key))}</span>
            </li>
          `,
        )
        .join("")}
    </ol>
  `;
}

function ensureWizard(issueId) {
  if (wizard.issueId !== issueId) {
    wizard = { issueId, step: 1, verified: false, reflection: {}, choice: null, receipt: null, error: null };
  }
}

function renderVote(issueId) {
  const issue = findIssue(issueId);
  if (!issue) {
    return `<section class="empty-state"><h2>${escapeHtml(t("notFound"))}</h2><a class="secondary-button" href="#/">${escapeHtml(t("back"))}</a></section>`;
  }
  ensureWizard(issue.id);

  const wrapperOpen = `
    <a class="back-link" href="#/issue/${encodeURIComponent(issue.id)}">${escapeHtml(t("backToIssue"))}</a>
    <section class="issue-header compact">
      <h2>${escapeHtml(localize(issue.title))}</h2>
      <p class="muted">${escapeHtml(localize(issue.question))}</p>
    </section>
  `;

  if (wizard.step === 5 && wizard.receipt) {
    const receipt = wizard.receipt;
    return `
      ${wrapperOpen}
      <section class="panel wizard-card receipt-card">
        <div class="receipt-check" aria-hidden="true">✓</div>
        <h3>${escapeHtml(t("receiptTitle"))}</h3>
        <p>${escapeHtml(t("receiptBody"))}</p>
        <p class="receipt-code">${escapeHtml(t("receiptLabel", { code: receipt.hash.slice(0, 12).toUpperCase() }))}</p>
        <p class="muted">${escapeHtml(t("yourVoteIs", { choice: choiceLabel(receipt.choice) }))}</p>
        <div class="notice small-notice">${escapeHtml(t("receiptRevoteNote"))}</div>
        <div class="button-row">
          <a class="primary-button" href="#/issue/${encodeURIComponent(issue.id)}">${escapeHtml(t("receiptBack"))}</a>
          <button type="button" class="secondary-button" data-action="revote">${escapeHtml(t("receiptChange"))}</button>
        </div>
      </section>
    `;
  }

  if (wizard.step === 1) {
    return `
      ${wrapperOpen}
      ${renderSteps(1)}
      <section class="panel wizard-card">
        <p class="eyebrow">${escapeHtml(t("stepLabel", { n: 1 }))}</p>
        <h3>${escapeHtml(t("identityTitle"))}</h3>
        <p>${escapeHtml(t("identityBody"))}</p>
        <p class="muted small">${escapeHtml(t("identityPrivacy"))}</p>
        ${wizard.verified
          ? `
            <div class="confirmation">${escapeHtml(t("identityDone"))}</div>
            <button type="button" class="primary-button" data-action="wizard-next">${escapeHtml(t("continueButton"))}</button>
          `
          : `<button type="button" class="primary-button" data-action="identity-verify">${escapeHtml(t("identityButton"))}</button>`}
      </section>
    `;
  }

  if (wizard.step === 2) {
    return `
      ${wrapperOpen}
      ${renderSteps(2)}
      <section class="panel wizard-card">
        <p class="eyebrow">${escapeHtml(t("stepLabel", { n: 2 }))}</p>
        <h3>${escapeHtml(t("briefTitle"))}</h3>
        <p class="muted">${escapeHtml(t("briefNote"))}</p>
        <div class="perspective-list">${perspectivesHtml(issue)}</div>
        <div class="button-row">
          <button type="button" class="primary-button" data-action="wizard-next">${escapeHtml(t("briefContinue"))}</button>
        </div>
      </section>
    `;
  }

  if (wizard.step === 3) {
    const questions = localizeList(issue.reflectionQuestions);
    const reflectionText = Object.values(wizard.reflection ?? {}).join(" ").trim();
    const canContinue = reflectionText.length >= 5;
    return `
      ${wrapperOpen}
      ${renderSteps(3)}
      <section class="panel wizard-card">
        <p class="eyebrow">${escapeHtml(t("stepLabel", { n: 3 }))}</p>
        <h3>${escapeHtml(t("reflectionTitle"))}</h3>
        <p>${escapeHtml(t("reflectionBody"))}</p>
        <form id="reflection-form" class="form-stack">
          ${questions
            .map(
              (question, index) => `
                <label class="field">
                  <span>${escapeHtml(question)}</span>
                  <textarea rows="3" data-reflection-index="${index}" placeholder="${escapeHtml(t("reflectionPlaceholder"))}">${escapeHtml(wizard.reflection?.[index] ?? "")}</textarea>
                </label>
              `,
            )
            .join("")}
        </form>
        <p class="muted small">${escapeHtml(t("reflectionHint"))}</p>
        <div class="button-row">
          <button type="button" id="reflection-continue" class="primary-button" data-action="wizard-next" ${canContinue ? "" : "disabled"}>${escapeHtml(t("reflectionContinue"))}</button>
          <button type="button" class="text-button" data-action="wizard-skip-reflection">${escapeHtml(t("reflectionSkip"))}</button>
        </div>
      </section>
    `;
  }

  const choiceOptions = ["for", "against", "abstain"]
    .map(
      (choice) => `
        <label class="choice-option">
          <input type="radio" name="choice" value="${choice}" ${wizard.choice === choice ? "checked" : ""} />
          <span>${escapeHtml(choiceLabel(choice))}</span>
        </label>
      `,
    )
    .join("");

  return `
    ${wrapperOpen}
    ${renderSteps(4)}
    <section class="panel wizard-card">
      <p class="eyebrow">${escapeHtml(t("stepLabel", { n: 4 }))}</p>
      <h3>${escapeHtml(t("ballotTitle"))}</h3>
      <p class="muted">${escapeHtml(t("ballotNote"))}</p>
      <div class="choice-list" role="radiogroup">${choiceOptions}</div>
      ${wizard.error ? `<p class="form-error">${escapeHtml(wizard.error)}</p>` : ""}
      <div class="button-row">
        <button type="button" id="cast-ballot" class="primary-button" data-action="cast-ballot" ${wizard.choice ? "" : "disabled"}>${escapeHtml(t("ballotSubmit"))}</button>
      </div>
    </section>
  `;
}

function renderInfo() {
  const copy = INFO_COPY[state.locale] ?? INFO_COPY.en;
  const explainer = EXPLAINER_COPY[state.locale] ?? EXPLAINER_COPY.en;
  const steps = copy.steps
    .map(
      (step, index) => `
        <article class="info-step">
          <span class="step-number">${index + 1}</span>
          <h3>${escapeHtml(step.title)}</h3>
          <p>${escapeHtml(step.body)}</p>
        </article>
      `,
    )
    .join("");
  const limits = copy.limits
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");
  const links = copy.links
    .map(
      (link) =>
        `<li><a href="${escapeHtml(link.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)} →</a></li>`,
    )
    .join("");
  const democracyPoints = explainer.democracyPoints
    .map(
      (point) => `
        <article class="explainer-point">
          <h3>${escapeHtml(point.title)}</h3>
          <p>${escapeHtml(point.body)}</p>
        </article>
      `,
    )
    .join("");
  const timeline = explainer.timeline
    .map(
      (item) => `
        <div class="timeline-item">
          <span class="timeline-year">${escapeHtml(item.year)}</span>
          <p>${escapeHtml(item.text)}</p>
        </div>
      `,
    )
    .join("");
  const modernPoints = explainer.modernPoints
    .map(
      (point) => `
        <article class="explainer-point">
          <h3>${escapeHtml(point.title)}</h3>
          <p>${escapeHtml(point.body)}</p>
        </article>
      `,
    )
    .join("");
  const sources = explainer.sources
    .map(
      (source) =>
        `<li><a href="${escapeHtml(source.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.label)} →</a></li>`,
    )
    .join("");

  return `
    <div class="info-page">
      <a class="back-link" href="#/">${escapeHtml(copy.back)}</a>
      <section class="info-hero">
        <p class="eyebrow">${escapeHtml(copy.eyebrow)}</p>
        <h2>${escapeHtml(copy.title)}</h2>
        <p class="lede">${escapeHtml(copy.intro)}</p>
      </section>
      <section class="info-steps">${steps}</section>

      <blockquote class="quote-card">
        <p class="quote-text">“${escapeHtml(explainer.quote)}”</p>
        <footer>
          <span class="quote-attr">— ${escapeHtml(explainer.quoteAttribution)}</span>
          <span class="quote-note">${escapeHtml(explainer.quoteNote)}</span>
        </footer>
      </blockquote>

      <section class="panel explainer-section">
        <h2>${escapeHtml(explainer.democracyTitle)}</h2>
        <p class="lede">${escapeHtml(explainer.democracyIntro)}</p>
        <div class="explainer-points">${democracyPoints}</div>
      </section>

      <section class="panel explainer-section">
        <h2>${escapeHtml(explainer.votingTitle)}</h2>
        <p>${escapeHtml(explainer.votingIntro)}</p>
        <div class="timeline">${timeline}</div>
        <p class="muted">${escapeHtml(explainer.votingOutro)}</p>
      </section>

      <section class="panel explainer-section">
        <h2>${escapeHtml(explainer.modernTitle)}</h2>
        <div class="explainer-points">${modernPoints}</div>
        <div class="notice small-notice">${escapeHtml(explainer.disclaimer)}</div>
      </section>

      <div class="info-grid">
        <section class="panel">
          <h3>${escapeHtml(copy.notesTitle)}</h3>
          <p>${escapeHtml(copy.notesBody)}</p>
        </section>
        <section class="panel">
          <h3>${escapeHtml(copy.whyTitle)}</h3>
          <p>${escapeHtml(copy.whyBody)}</p>
        </section>
        <section class="panel">
          <h3>${escapeHtml(copy.limitsTitle)}</h3>
          <ul class="info-list">${limits}</ul>
        </section>
        <section class="panel">
          <h3>${escapeHtml(copy.realTitle)}</h3>
          <p>${escapeHtml(copy.realBody)}</p>
          <h4 class="info-links-title">${escapeHtml(copy.linksTitle)}</h4>
          <ul class="info-link-list">${links}</ul>
        </section>
      </div>

      <section class="panel explainer-section sources-panel">
        <h2>${escapeHtml(explainer.sourcesTitle)}</h2>
        <ul class="info-link-list">${sources}</ul>
      </section>
    </div>
  `;
}

function renderPropose() {
  const draft = ui.proposalDraft ?? {};
  return `
    <a class="back-link" href="#/">${escapeHtml(t("back"))}</a>
    <section class="panel propose-panel">
      <p class="eyebrow">${escapeHtml(t("navPropose"))}</p>
      <h2>${escapeHtml(t("proposeTitle"))}</h2>
      <p>${escapeHtml(t("proposeIntro"))}</p>
      ${ui.proposalDraft?.error ? `<p class="form-error">${escapeHtml(t("proposeError"))}</p>` : ""}
      <form id="proposal-form" class="form-stack">
        <label class="field">
          <span>${escapeHtml(t("fieldTitle"))}</span>
          <input name="title" required value="${escapeHtml(draft.title ?? "")}" />
        </label>
        <label class="field">
          <span>${escapeHtml(t("fieldQuestion"))}</span>
          <textarea name="question" rows="2" required>${escapeHtml(draft.question ?? "")}</textarea>
        </label>
        <div class="two-fields">
          <div>
            <label class="field">
              <span>${escapeHtml(t("fieldFor"))}</span>
              <textarea name="perspectiveFor" rows="4" required>${escapeHtml(draft.perspectiveFor ?? "")}</textarea>
            </label>
            <label class="field">
              <span>${escapeHtml(t("fieldSourceFor"))}</span>
              <input name="sourceFor" value="${escapeHtml(draft.sourceFor ?? "")}" />
            </label>
          </div>
          <div>
            <label class="field">
              <span>${escapeHtml(t("fieldAgainst"))}</span>
              <textarea name="perspectiveAgainst" rows="4" required>${escapeHtml(draft.perspectiveAgainst ?? "")}</textarea>
            </label>
            <label class="field">
              <span>${escapeHtml(t("fieldSourceAgainst"))}</span>
              <input name="sourceAgainst" value="${escapeHtml(draft.sourceAgainst ?? "")}" />
            </label>
          </div>
        </div>
        <label class="field">
          <span>${escapeHtml(t("fieldReflection"))}</span>
          <input name="reflectionQuestion" value="${escapeHtml(draft.reflectionQuestion ?? "")}" />
        </label>
        <div class="button-row">
          <button type="submit" class="primary-button">${escapeHtml(t("proposeSubmit"))}</button>
          <a class="secondary-button" href="#/">${escapeHtml(t("cancel"))}</a>
        </div>
      </form>
    </section>
  `;
}

async function render() {
  const route = parseRoute();
  let content = "";
  if (route.name === "home") content = renderHome();
  else if (route.name === "issue") content = await renderIssue(route.issueId);
  else if (route.name === "vote") content = renderVote(route.issueId);
  else if (route.name === "info") content = renderInfo();
  else content = renderPropose();

  document.documentElement.lang = state.locale === "th" ? "th" : "en";
  const backdropColumns =
    route.name === "home"
      ? ""
      : `
        <div class="columns-backdrop" aria-hidden="true">
          <img src="./column.svg" alt="" />
          <img src="./column.svg" alt="" />
        </div>
      `;
  app.innerHTML = `
    ${renderHeader()}
    ${backdropColumns}
    <main class="page-shell">${content}</main>
    ${renderFooter()}
  `;
}

async function handleCastBallot() {
  if (!wizard.choice) {
    wizard.error = t("ballotMissing");
    await render();
    return;
  }
  const issue = findIssue(wizard.issueId);
  if (!issue) return;
  const voterNullifier = await deriveNullifier(state.voterSecret, issue.id);
  const { ballot, auditEntry } = await createBallot({
    issueId: issue.id,
    choice: wizard.choice,
    voterNullifier,
    existingBallots: state.ballots,
    existingAuditLog: state.auditLog,
  });
  state.ballots.push(ballot);
  state.auditLog.push(auditEntry);
  saveState();
  wizard.receipt = ballot;
  wizard.step = 5;
  wizard.error = null;
  ui.auditResult = null;
  await render();
}

app.addEventListener("click", async (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;

  if (action === "toggle-locale") {
    state.locale = state.locale === "en" ? "th" : "en";
    saveState();
    await render();
  } else if (action === "reset-demo") {
    if (!window.confirm(t("resetConfirm"))) return;
    localStorage.removeItem(STORAGE_KEY);
    state = createDefaultState();
    saveState();
    wizard = { issueId: null, step: 1, verified: false, reflection: {}, choice: null, receipt: null, error: null };
    ui = { auditResult: null, proposalDraft: null, noteDraft: null, noteFeedback: null };
    location.hash = "#/";
    await render();
  } else if (action === "start-vote") {
    const issueId = target.dataset.issueId;
    const step = Number(target.dataset.step) || 1;
    wizard = {
      issueId,
      step,
      verified: step === 4,
      reflection: {},
      choice: null,
      receipt: null,
      error: null,
    };
    location.hash = `#/issue/${encodeURIComponent(issueId)}/vote`;
  } else if (action === "identity-verify") {
    wizard.verified = true;
    await render();
  } else if (action === "wizard-next") {
    if (wizard.step < 4) {
      wizard.step += 1;
      await render();
    }
  } else if (action === "wizard-skip-reflection") {
    wizard.step = 4;
    await render();
  } else if (action === "cast-ballot") {
    await handleCastBallot();
  } else if (action === "revote") {
    wizard.step = 4;
    wizard.verified = true;
    wizard.choice = null;
    wizard.receipt = null;
    wizard.error = null;
    await render();
  } else if (action === "verify-audit") {
    const issueId = target.dataset.issueId;
    const chain = await verifyAuditLog(state.auditLog);
    const ballotCheck = await verifyBallotsAgainstAudit(state.ballots, state.auditLog);
    ui.auditResult = {
      issueId,
      ok: chain.ok && ballotCheck.ok,
      count: chain.count,
    };
    await render();
    document.getElementById("tally")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

app.addEventListener("input", (event) => {
  const target = event.target;
  if (target.matches("textarea[data-reflection-index]")) {
    const index = Number(target.dataset.reflectionIndex);
    wizard.reflection[index] = target.value;
    const button = document.getElementById("reflection-continue");
    if (button) {
      const total = Object.values(wizard.reflection).join(" ").trim();
      button.disabled = total.length < 5;
    }
  }
  if (target.matches("#note-form textarea[name=noteBody], #note-form input[name=noteSource]")) {
    const form = target.closest("#note-form");
    const data = new FormData(form);
    ui.noteDraft = {
      issueId: form.dataset.issueId,
      body: String(data.get("noteBody") ?? ""),
      source: String(data.get("noteSource") ?? ""),
    };
  }
});

app.addEventListener("change", (event) => {
  const target = event.target;
  if (target.matches('input[name="choice"]')) {
    wizard.choice = target.value;
    wizard.error = null;
    const button = document.getElementById("cast-ballot");
    if (button) button.disabled = false;
  }
});

app.addEventListener("submit", async (event) => {
  const form = event.target;
  if (form.id === "note-form") {
    event.preventDefault();
    const issueId = form.dataset.issueId;
    const data = Object.fromEntries(new FormData(form).entries());
    const body = String(data.noteBody ?? "").trim();
    const source = String(data.noteSource ?? "").trim();
    if (!body) {
      ui.noteDraft = {
        issueId,
        body: String(data.noteBody ?? ""),
        source: String(data.noteSource ?? ""),
      };
      ui.noteFeedback = { issueId, kind: "error", key: "noteMissing" };
    } else {
      await postCommunityNote(issueId, body, source);
      ui.noteDraft = null;
      ui.noteFeedback = { issueId, kind: "success", key: "notePosted" };
    }
    await render();
    document.getElementById("notes")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  if (form.id !== "proposal-form") return;
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const validated = validateProposalInput(data);
  if (!validated.ok) {
    ui.proposalDraft = { ...data, error: true };
    await render();
    return;
  }
  const reflectionQuestion = validated.reflectionQuestion || t("defaultReflection");
  const issue = {
    id: `proposal-${randomId()}`,
    createdAt: new Date().toISOString(),
    title: validated.title,
    question: validated.question,
    perspectives: [
      {
        stance: "for",
        body: validated.perspectiveFor,
        source: validated.sourceFor,
      },
      {
        stance: "against",
        body: validated.perspectiveAgainst,
        source: validated.sourceAgainst,
      },
    ],
    reflectionQuestions: [reflectionQuestion],
  };
  state.proposals.push(issue);
  saveState();
  ui.proposalDraft = null;
  location.hash = `#/issue/${encodeURIComponent(issue.id)}`;
});

window.addEventListener("hashchange", () => {
  render();
});

state = loadState();
render();
