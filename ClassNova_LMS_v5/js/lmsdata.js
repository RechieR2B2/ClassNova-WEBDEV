const LMS_DEFAULT_STATE_V5 = {
  portalTitle: 'ClassNova LMS',
  semesterLabel: '1st Semester 2026-2027',
  studentFeatures: {
    showProgress: true,
    showAssignments: true,
    showSyllabus: true,
    showCalendar: true,
    showScheduler: true,
    showTodos: true,
    showPerformance: true,
    showTuition: true
  },
  courses: [
    {
      code: 'CS-301',
      title: 'Web Systems & Technologies',
      instructor: 'Prof. Elena Cruz',
      units: 3,
      image: 'assets/defaultbg.jpg',
      progress: 84,
      grade: 93,
      quizScore: 91,
      labScore: 95,
      examScore: 92,
      weights: { quiz: 25, lab: 40, exam: 35 },
      allowLateSubmissions: true,
      latePenaltyPerDay: 5,
      gradingPolicy: 'Standard 60% Passing Threshold • Lab-intensive coursework',
      announcements: 'Finals modular project rubric posted. Submit ZIP + live demo link before deadline.'
    },
    {
      code: 'IT-204',
      title: 'Database Management Systems',
      instructor: 'Prof. Marco Reyes',
      units: 3,
      image: 'assets/CN_logo.png',
      progress: 72,
      grade: 89,
      quizScore: 88,
      labScore: 90,
      examScore: 89,
      weights: { quiz: 20, lab: 45, exam: 35 },
      allowLateSubmissions: true,
      latePenaltyPerDay: 10,
      gradingPolicy: 'SQL query accuracy & normalization correctness weighted heavily',
      announcements: 'Stored procedures lab check-off scheduled for Week 11.'
    },
    {
      code: 'CS-312',
      title: 'Artificial Intelligence Fundamentals',
      instructor: 'Dr. Sofia Lim',
      units: 3,
      image: 'assets/defaultbg.jpg',
      progress: 65,
      grade: 91,
      quizScore: 90,
      labScore: 92,
      examScore: 91,
      weights: { quiz: 30, lab: 30, exam: 40 },
      allowLateSubmissions: false,
      latePenaltyPerDay: 0,
      gradingPolicy: 'Strict deadlines on algorithmic problem sets and heuristic benchmarks',
      announcements: 'Review A* search admissibility proofs prior to quiz.'
    },
    {
      code: 'ENT-101',
      title: 'Technopreneurship & Innovation',
      instructor: 'Prof. David Tan',
      units: 3,
      image: 'assets/CN_logo.png',
      progress: 92,
      grade: 96,
      quizScore: 95,
      labScore: 97,
      examScore: 96,
      weights: { quiz: 20, lab: 50, exam: 30 },
      allowLateSubmissions: true,
      latePenaltyPerDay: 5,
      gradingPolicy: 'Team pitch validation, customer discovery logs & financial projections',
      announcements: 'Group validation decks due Friday; bring prototype mockups.'
    }
  ],
  syllabus: [
    {
      id: 1,
      course: 'CS-301',
      week: 'Weeks 1-4',
      topic: 'Modern HTML5, CSS3 Responsive Grid & DOM Architecture',
      objectives: 'Build semantic layouts, CSS custom properties, and accessible interactive forms.',
      status: 'Completed'
    },
    {
      id: 2,
      course: 'CS-301',
      week: 'Weeks 5-9',
      topic: 'Client-Side State, LocalStorage & Dynamic Data Rendering',
      objectives: 'Manage persistent state, modular JS controllers, and data visualizations.',
      status: 'In Progress'
    },
    {
      id: 3,
      course: 'IT-204',
      week: 'Weeks 1-8',
      topic: 'Relational Modeling, Normalization (1NF-BCNF) & SQL Queries',
      objectives: 'Design normalized schemas, stored procedures, and indexing strategies.',
      status: 'In Progress'
    },
    {
      id: 4,
      course: 'CS-312',
      week: 'Weeks 1-10',
      topic: 'State Space Search, Heuristics & Knowledge Representation',
      objectives: 'Analyze uninformed/informed search algorithms and symbolic reasoning.',
      status: 'In Progress'
    },
    {
      id: 5,
      course: 'ENT-101',
      week: 'Weeks 1-12',
      topic: 'Value Proposition Design, Lean Canvas & Market Validation',
      objectives: 'Validate customer segments, pricing models, and unit economics.',
      status: 'Completed'
    }
  ],
  todos: [
    { id: 1, text: 'Submit WebDev Finals modular project', priority: 'High', due: '2026-12-03', done: false },
    { id: 2, text: 'Review ER Diagram normalization notes', priority: 'Medium', due: '2026-12-05', done: false },
    { id: 3, text: 'Finalize group business pitch deck', priority: 'High', due: '2026-12-07', done: true }
  ],
  assignments: [
    {
      id: 101,
      course: 'CS-301',
      kind: 'Assignment',
      submissionMode: 'both',
      title: 'Modular LMS Web Architecture',
      due: '2026-12-03',
      status: 'Pending',
      score: '-',
      submissionText: '',
      attachmentName: ''
    },
    {
      id: 102,
      course: 'IT-204',
      kind: 'Activity',
      submissionMode: 'file',
      title: 'SQL Stored Procedures Lab File',
      due: '2026-12-06',
      status: 'Submitted',
      score: '92/100',
      submissionText: '',
      attachmentName: 'it204_stored_procs.sql'
    },
    {
      id: 103,
      course: 'CS-312',
      kind: 'Activity',
      submissionMode: 'text',
      title: 'A* Heuristic Admissibility Reflection',
      due: '2026-12-09',
      status: 'Pending',
      score: '-',
      submissionText: '',
      attachmentName: ''
    },
    {
      id: 104,
      course: 'ENT-101',
      kind: 'Assignment',
      submissionMode: 'both',
      title: 'Business Model Canvas Validation',
      due: '2026-11-28',
      status: 'Graded',
      score: '96/100',
      submissionText: 'Validated customer segments and roll pricing model.',
      attachmentName: 'pizzarizza_bmc.pdf'
    }
  ],
  answerForum: [
    {
      id: 201,
      course: 'CS-301',
      type: 'multiple_choice',
      question: 'Which CSS feature enables responsive multi-column cards without fixed pixel widths?',
      options: ['CSS Grid with auto-fit & minmax()', 'Table cell-padding only', 'Fixed 1920px containers', 'Inline marquee tags'],
      correctOptionIndex: 0,
      modelAnswer: 'auto-fit / auto-fill with minmax() adapts columns dynamically across viewports.',
      explanation: 'Using grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)) automatically wraps cards cleanly on desktop and mobile.',
      studentResponses: [
        { studentName: 'Alex Rivera', answer: 'CSS Grid with auto-fit & minmax()', isCorrect: true, time: 'Today, 10:15 AM' }
      ]
    },
    {
      id: 202,
      course: 'IT-204',
      type: 'short_answer',
      question: 'Explain why a table in 3rd Normal Form (3NF) must eliminate transitive dependencies.',
      options: [],
      correctOptionIndex: 0,
      modelAnswer: 'Non-key attributes must depend solely on the primary key, not on another non-key attribute, preventing update and deletion anomalies.',
      explanation: 'Eliminating transitive dependencies separates derived or secondary attributes into their own normalized relation.',
      studentResponses: [
        { studentName: 'Bianca Santos', answer: 'Prevents update anomalies when non-key columns depend on other non-key attributes.', isCorrect: true, time: 'Yesterday' }
      ]
    }
  ],
  events: [
    { day: 3, title: 'CS-301 Finals Due', type: 'deadline' },
    { day: 10, title: 'Midterm Practical', type: 'exam' },
    { day: 18, title: 'University Foundation Day', type: 'holiday' },
    { day: 22, title: 'Final Project Defense', type: 'exam' }
  ],
  notifications: [
    { id: 1, text: 'Faculty published customizable answer forum & rubric settings.', time: '10m ago', unread: true },
    { id: 2, text: 'ENT-101 Business Model Canvas graded (96/100).', time: '2h ago', unread: true },
    { id: 3, text: 'Tuition installment reminder due on Dec 15, 2026.', time: '1d ago', unread: false }
  ],
  tuition: {
    totalAssessment: 24500,
    scholarshipDiscount: 4500,
    paidAmount: 13500,
    payments: [
      {
        ref: 'OR-88412',
        date: '2026-08-12',
        desc: 'Downpayment & Registration',
        method: 'GCash',
        accountMask: '0917 •••• 4821',
        amount: 8500
      },
      {
        ref: 'OR-90145',
        date: '2026-10-15',
        desc: 'Midterm Installment',
        method: 'PayMaya',
        accountMask: '0928 •••• 7710',
        amount: 5000
      }
    ]
  },
  studentsRoster: [
    { id: 'STU-2026-108', name: 'Alex Rivera', section: 'BSIT-3A', cs301: 93, it204: 89, cs312: 91, ent101: 96, progress: 78 },
    { id: 'STU-2026-114', name: 'Bianca Santos', section: 'BSIT-3A', cs301: 95, it204: 94, cs312: 93, ent101: 98, progress: 88 },
    { id: 'STU-2026-121', name: 'Carlo Mendoza', section: 'BSIT-3A', cs301: 84, it204: 82, cs312: 86, ent101: 88, progress: 61 },
    { id: 'STU-2026-129', name: 'Daniella Reyes', section: 'BSIT-3B', cs301: 97, it204: 96, cs312: 98, ent101: 97, progress: 94 }
  ]
};

function mergeDeepDefaults(target, defaults) {
  const result = Object.assign({}, defaults, target || {});
  for (const key of Object.keys(defaults)) {
    const defVal = defaults[key];
    const curVal = target ? target[key] : undefined;
    if (defVal && typeof defVal === 'object' && !Array.isArray(defVal)) {
      result[key] = mergeDeepDefaults(curVal, defVal);
    } else if (curVal === undefined || curVal === null) {
      result[key] = JSON.parse(JSON.stringify(defVal));
    }
  }
  return result;
}

function getLMSState() {
  const raw = localStorage.getItem('cn_lms_state_v5');
  if (!raw) {
    localStorage.setItem('cn_lms_state_v5', JSON.stringify(LMS_DEFAULT_STATE_V5));
    return JSON.parse(JSON.stringify(LMS_DEFAULT_STATE_V5));
  }
  try {
    const parsed = JSON.parse(raw);
    return mergeDeepDefaults(parsed, LMS_DEFAULT_STATE_V5);
  } catch (err) {
    localStorage.setItem('cn_lms_state_v5', JSON.stringify(LMS_DEFAULT_STATE_V5));
    return JSON.parse(JSON.stringify(LMS_DEFAULT_STATE_V5));
  }
}

function saveLMSState(state) {
  localStorage.setItem('cn_lms_state_v5', JSON.stringify(state));
}

function resetLMSState() {
  localStorage.setItem('cn_lms_state_v5', JSON.stringify(LMS_DEFAULT_STATE_V5));
  return JSON.parse(JSON.stringify(LMS_DEFAULT_STATE_V5));
}