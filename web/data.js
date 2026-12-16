export const seedCommunityNotes = [
  {
    id: "note-bike-lane-counts",
    issueId: "main-street-bike-lane",
    body: {
      en: "Context: a fictional 2025 traffic count found about 420 cyclists using Main Street during the morning peak. The count did not estimate how many trips would shift from cars.",
      th: "บริบท: การสำรวจการจราจรสมมติในปี 2025 พบผู้ปั่นจักรยานประมาณ 420 คนใช้ถนนสายหลักในช่วงเช้าที่มีการจราจรหนาแน่น การสำรวจนี้ไม่ได้ประเมินว่าจะมีการเปลี่ยนจากการขับรถมาเป็นการปั่นจักรยานกี่เที่ยว",
    },
    source: {
      en: "Illustrative source: Main Street traffic count (demo data)",
      th: "แหล่งอ้างอิงตัวอย่าง: การสำรวจการจราจรถนนสายหลัก (ข้อมูลสาธิต)",
    },
    createdAt: "2026-12-15T08:15:00.000Z",
  },
  {
    id: "note-bike-lane-loading",
    issueId: "main-street-bike-lane",
    body: {
      en: "Correction to the debate: the current proposal keeps two loading bays on side streets and removes 18 on-street parking spaces. The draft plan is not linked here yet.",
      th: "การแก้ไขข้อมูลในการถกเถียง: ข้อเสนอปัจจุบันยังคงพื้นที่ขนของสองแห่งไว้ที่ถนนซอย และลดที่จอดรถริมถนน 18 ช่อง ยังไม่ได้แนบลิงก์ร่างแผนในหน้านี้",
    },
    source: {
      en: "Illustrative source: Draft mobility plan, section 4 (demo data)",
      th: "แหล่งอ้างอิงตัวอย่าง: ร่างแผนการเดินทาง ข้อ 4 (ข้อมูลสาธิต)",
    },
    createdAt: "2026-12-15T08:42:00.000Z",
  },
  {
    id: "note-school-bus",
    issueId: "later-school-start",
    body: {
      en: "Context: under the fictional district timetable, shifting the start to 9:00 would move four bus routes by 45 minutes and leave athletic practice finishing after 18:00.",
      th: "บริบท: ตามตารางเวลาสมมติของเขตการศึกษา การเลื่อนเริ่มเรียนเป็น 9:00 จะเลื่อนเส้นทางรถบัสสี่สายไป 45 นาที และทำให้การซ้อมกีฬาจบหลัง 18:00",
    },
    source: {
      en: "Illustrative source: District transport timetable (demo data)",
      th: "แหล่งอ้างอิงตัวอย่าง: ตารางขนส่งของเขตการศึกษา (ข้อมูลสาธิต)",
    },
    createdAt: "2026-12-15T09:05:00.000Z",
  },
];

export const seedIssues = [
  {
    id: "main-street-bike-lane",
    createdAt: "2026-12-16T00:00:00.000Z",
    title: {
      en: "Protected bike lane on Main Street",
      th: "เลนจักรยานมีเกราะบนถนนสายหลัก",
    },
    question: {
      en: "Should the community add a protected two-way bike lane on Main Street?",
      th: "ชุมชนควรเพิ่มเลนจักรยานสองทางที่มีเกราะป้องกันบนถนนสายหลักหรือไม่",
    },
    perspectives: [
      {
        stance: "for",
        body: {
          en: "A protected lane separates cyclists from car traffic and makes short trips safer for children, older people, and new riders. Supporters argue it reduces congestion and pollution by making cycling a practical alternative for trips under three kilometres.",
          th: "เลนที่มีเกราะป้องกันแยกผู้ปั่นจักรยานออกจากรถยนต์ และทำให้การเดินทางระยะสั้นปลอดภัยขึ้นสำหรับเด็ก ผู้สูงอายุ และผู้เริ่มปั่นจักรยาน ผู้สนับสนุนโต้แย้งว่าช่วยลดความแออัดและมลพิษ เพราะทำให้จักรยานเป็นทางเลือกที่ใช้ได้จริงสำหรับการเดินทางต่ำกว่าสามกิโลเมตร",
        },
        source: {
          en: "Illustrative source: City mobility plan (demo data)",
          th: "แหล่งอ้างอิงตัวอย่าง: แผนการเดินทางของเมือง (ข้อมูลสาธิต)",
        },
      },
      {
        stance: "against",
        body: {
          en: "The plan removes parking spaces and narrows the road for delivery vehicles and customers. Opponents worry about the cost of construction and maintenance, and suggest safer crossings and lower speed limits instead.",
          th: "แผนนี้ลบที่จอดรถและทำให้ถนนแคบลงสำหรับรถส่งของและลูกค้า ผู้ค้านค้านกังวลเรื่องค่าก่อสร้างและบำรุงรักษา และเสนอให้ปรับปรุงทางข้ามและลดความเร็วแทน",
        },
        source: {
          en: "Illustrative source: Local business association (demo data)",
          th: "แหล่งอ้างอิงตัวอย่าง: สมาคมธุรกิจท้องถิ่น (ข้อมูลสาธิต)",
        },
      },
    ],
    reflectionQuestions: {
      en: [
        "What would change your mind about this plan?",
        "Who in the community is most affected by this decision?",
      ],
      th: [
        "อะไรจะทำให้คุณเปลี่ยนใจเกี่ยวกับแผนนี้",
        "ใครในชุมชนได้รับผลกระทบมากที่สุดจากการตัดสินใจนี้",
      ],
    },
  },
  {
    id: "later-school-start",
    createdAt: "2026-12-16T00:00:00.000Z",
    title: {
      en: "Later school start time",
      th: "เลื่อนเวลาเริ่มเรียนให้ช้าลง",
    },
    question: {
      en: "Should local secondary schools start at 9:00 instead of 8:00?",
      th: "โรงเรียนมัธยมในท้องถิ่นควรเริ่มเรียนเวลา 9:00 แทน 8:00 หรือไม่",
    },
    perspectives: [
      {
        stance: "for",
        body: {
          en: "Starting later aligns school hours with adolescent sleep patterns. Supporters say students are more alert in morning classes, miss fewer days, and have better mental health when they can sleep longer.",
          th: "การเริ่มเรียนช้าลงสอดคล้องกับจังหวะการนอนของวัยรุ่น ผู้สนับสนุนกล่าวว่านักเรียนจะตื่นตัวในคาบเช้ามากขึ้น ขาดเรียนน้อยลง และมีสุขภาพจิตดีขึ้นเมื่อได้นอนนานขึ้น",
        },
        source: {
          en: "Illustrative source: Adolescent sleep research summary (demo data)",
          th: "แหล่งอ้างอิงตัวอย่าง: สรุปงานวิจัยการนอนของวัยรุ่น (ข้อมูลสาธิต)",
        },
      },
      {
        stance: "against",
        body: {
          en: "A later start pushes activities and homework into the evening and complicates transport and parents' work schedules. Critics suggest fixing schedules and reducing late-night screen use before changing the school day.",
          th: "การเริ่มช้าลงดันกิจกรรมและการบ้านไปตอนเย็น และทำให้การเดินทางกับตารางงานของผู้ปกครองยุ่งยากขึ้น ผู้วิพากษ์วิจารณ์เสนอให้จัดการตารางเวลาและการใช้หน้าจอตอนดึกก่อนจะเปลี่ยนเวลาเรียน",
        },
        source: {
          en: "Illustrative source: Parent-teacher council (demo data)",
          th: "แหล่งอ้างอิงตัวอย่าง: คณะผู้ปกครองและครู (ข้อมูลสาธิต)",
        },
      },
    ],
    reflectionQuestions: {
      en: [
        "What trade-offs matter most for students and families?",
        "What evidence would help you decide?",
      ],
      th: [
        "ข้อแลกเปลี่ยนใดสำคัญที่สุดสำหรับนักเรียนและครอบครัว",
        "หลักฐานแบบใดจะช่วยให้คุณตัดสินใจได้",
      ],
    },
  },
];
