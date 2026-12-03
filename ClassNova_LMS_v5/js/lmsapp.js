let lmsState = getLMSState();
const currentRole = document.body.dataset.role || 'student';
let activeSubmissionId = null;
let selectedReceiptRef = null;
let draftCourseImageData = 'assets/defaultbg.jpg';
let draftEditCourseImageData = '';
let draftProfileAvatarData = '';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function computeCourseWeightedGrade(course) {
  const w = course.weights || { quiz: 25, lab: 40, exam: 35 };
  return Math.round(
    (Number(course.quizScore || 0) * (Number(w.quiz || 0) / 100)) +
    (Number(course.labScore || 0) * (Number(w.lab || 0) / 100)) +
    (Number(course.examScore || 0) * (Number(w.exam || 0) / 100))
  );
}

function updateSummaryStats() {
  const courses = lmsState.courses || [];
  const avgProg = courses.length
    ? Math.round(courses.reduce((acc, c) => acc + (Number(c.progress) || 0), 0) / courses.length)
    : 0;
  const overallEl = document.getElementById('overallProgressStat');
  if (overallEl) overallEl.textContent = `${avgProg}%`;

  const gwaEl = document.getElementById('academicStandingStat');
  if (gwaEl && courses.length) {
    const totalUnits = courses.reduce((sum, c) => sum + (Number(c.units) || 3), 0) || 1;
    const weightedSum = courses.reduce((sum, c) => {
      const grade = c.grade != null ? Number(c.grade) : computeCourseWeightedGrade(c);
      return sum + grade * (Number(c.units) || 3);
    }, 0);
    gwaEl.textContent = `${(weightedSum / totalUnits).toFixed(2)}%`;
  }

  const t = lmsState.tuition;
  const dashBalEl = document.getElementById('dashboardTuitionBalance');
  if (dashBalEl && t) {
    const net = (Number(t.totalAssessment) || 0) - (Number(t.scholarshipDiscount) || 0);
    const bal = Math.max(0, net - (Number(t.paidAmount) || 0));
    dashBalEl.textContent = `₱${bal.toLocaleString()}`;
  }
}


document.addEventListener('DOMContentLoaded', () => {
  hydrateUserProfile();
  applyRoleAndCustomizations();
  setupNavigation();
  renderAllModules();
});

function getCurrentUserProfile() {
  const stored = JSON.parse(localStorage.getItem('cn_user') || 'null');
  const fallbackName = currentRole === 'teacher' ? 'Prof. Elena Cruz' : 'Alex Rivera';
  const fallbackId = currentRole === 'teacher' ? 'FAC-2026-014' : 'STU-2026-108';
  const fallbackEmail = currentRole === 'teacher' ? 'elena.cruz@classnova.edu' : 'alex.rivera@classnova.edu';
  const fallbackProgram = currentRole === 'teacher' ? 'College of Computer & Information Sciences' : 'BSIT - 3rd Year';
  const fallbackBio = currentRole === 'teacher'
    ? 'Faculty instructor for Web Systems, syllabus architecture, and academic rubrics.'
    : 'Student learner tracking coursework, assignments, answer forums, and tuition receipts.';
  const fallbackAvatar = stored?.avatar || 'assets/CN_logo.png';

  return {
    name: stored?.name || fallbackName,
    email: stored?.email || fallbackEmail,
    id: stored?.id || fallbackId,
    program: stored?.program || fallbackProgram,
    bio: stored?.bio || fallbackBio,
    avatar: fallbackAvatar
  };
}

function hydrateUserProfile() {
  const user = getCurrentUserProfile();
  draftProfileAvatarData = user.avatar;

  document.querySelectorAll('.user-display-name').forEach(el => el.textContent = user.name);
  document.querySelectorAll('.user-display-id').forEach(el => el.textContent = user.id);
  document.querySelectorAll('.user-display-program').forEach(el => el.textContent = user.program);
  document.querySelectorAll('.user-display-bio').forEach(el => el.textContent = user.bio);
  document.querySelectorAll('.user-avatar-img').forEach(img => {
    img.src = user.avatar || 'assets/CN_logo.png';
  });

  const welcomeHeading = document.getElementById('welcomeBannerHeading');
  if (welcomeHeading) {
    welcomeHeading.textContent = `WELCOME, ${user.name.toUpperCase()}`;
  }

  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  setVal('settingsName', user.name);
  setVal('settingsEmail', user.email);
  setVal('settingsProgram', user.program);
  setVal('settingsBio', user.bio);

  const preview = document.getElementById('profileAvatarPreview');
  if (preview) preview.src = user.avatar || 'assets/CN_logo.png';
}

function handleProfileImageUpload(input) {
  const file = input?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    draftProfileAvatarData = reader.result;
    const preview = document.getElementById('profileAvatarPreview');
    if (preview) preview.src = draftProfileAvatarData;
    showToast(`Selected profile photo: ${file.name}`);
  };
  reader.readAsDataURL(file);
}

function saveUserSettings(e) {
  e.preventDefault();
  const stored = JSON.parse(localStorage.getItem('cn_user') || '{}');
  stored.name = document.getElementById('settingsName').value.trim() || stored.name;
  stored.email = document.getElementById('settingsEmail').value.trim() || stored.email;
  stored.program = document.getElementById('settingsProgram').value.trim() || stored.program;
  stored.bio = document.getElementById('settingsBio').value.trim() || stored.bio;
  stored.avatar = draftProfileAvatarData || stored.avatar || 'assets/CN_logo.png';
  localStorage.setItem('cn_user', JSON.stringify(stored));
  hydrateUserProfile();
  showToast('Profile image & account details saved!');
}

function applyRoleAndCustomizations() {
  const semEl = document.getElementById('semesterBadge');
  if (semEl) semEl.textContent = lmsState.semesterLabel;

  const semInput = document.getElementById('customSemesterInput');
  if (semInput) semInput.value = lmsState.semesterLabel;

  if (currentRole === 'student') {
    const map = {
      'sec-dashboard': lmsState.studentFeatures.showProgress,
      'sec-assignments': lmsState.studentFeatures.showAssignments,
      'sec-syllabus': lmsState.studentFeatures.showSyllabus,
      'sec-calendar': lmsState.studentFeatures.showCalendar,
      'sec-scheduler': lmsState.studentFeatures.showScheduler,
      'sec-todos': lmsState.studentFeatures.showTodos,
      'sec-performance': lmsState.studentFeatures.showPerformance,
      'sec-tuition': lmsState.studentFeatures.showTuition
    };

    Object.entries(map).forEach(([secId, enabled]) => {
      const navEl = document.querySelector(`.nav-item[data-target="${secId}"]`);
      if (navEl) navEl.style.display = enabled ? 'flex' : 'none';
      if (!enabled) {
        const secEl = document.getElementById(secId);
        if (secEl && secEl.classList.contains('active')) {
          const fallbackNav = document.querySelector('.nav-item[data-target="sec-settings"]') || document.querySelector('.nav-item');
          if (fallbackNav) fallbackNav.click();
        }
      }
    });
  }
}

function setupNavigation() {
  document.querySelectorAll('.nav-item[data-target]').forEach(item => {
    item.addEventListener('click', () => {
      const target = item.dataset.target;
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      item.classList.add('active');

      document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
      const activeSec = document.getElementById(target);
      if (activeSec) activeSec.classList.add('active');

      const titleEl = document.getElementById('pageTitle');
      if (titleEl) titleEl.textContent = item.dataset.title || 'Dashboard';

      if (target === 'sec-performance') renderPerformanceCharts();
      document.getElementById('sidebar')?.classList.remove('open');
    });
  });
}

function toggleSidebar() {
  document.getElementById('sidebar')?.classList.toggle('open');
}

function renderAllModules() {
  updateSummaryStats();
  renderProgress();
  renderCoursePolicies();
  renderSyllabus();
  renderTodos();
  renderCalendar();
  renderAssignments();
  renderAnswerForum();
  renderNotifications();
  renderTuition();
  renderPerformanceCharts();
  if (currentRole === 'teacher') {
    renderTeacherRoster();
    renderFeatureToggles();
    populateCourseSelectors();
    loadSelectedCourseCustomizer();
  }
}

/* Course Progress & Course Images */
function renderProgress() {
  const container = document.getElementById('courseProgressList');
  if (!container) return;

  container.innerHTML = lmsState.courses.map((c, idx) => {
    const w = c.weights || { quiz: 25, lab: 40, exam: 35 };
    const imgSrc = c.image || 'assets/defaultbg.jpg';
    const editableControls = currentRole === 'teacher'
      ? `<div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap">
           <label style="font-size:0.78rem;color:var(--text-muted)">Progress %:</label>
           <input type="number" min="0" max="100" value="${c.progress}" class="form-control" style="width:82px;padding:4px 8px" onchange="updateCourseProgress(${idx}, this.value)">
           <span class="badge badge-info">Weights: Q ${w.quiz}% / L ${w.lab}% / E ${w.exam}%</span>
           <span class="badge ${c.allowLateSubmissions ? 'badge-success' : 'badge-warning'}">${c.allowLateSubmissions ? 'Late Allowed (-' + c.latePenaltyPerDay + '%/d)' : 'No Late Submissions'}</span>
         </div>`
      : `<div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px">
           Grading Weights: Quizzes ${w.quiz}% • Labs ${w.lab}% • Exams ${w.exam}% • ${c.allowLateSubmissions ? 'Late allowed (-' + c.latePenaltyPerDay + '%/day)' : 'No late submissions'}
         </div>`;

    return `
      <div class="progress-item" style="display:flex;gap:14px;align-items:flex-start">
        <img src="${imgSrc}" alt="${c.code}" class="course-cover-thumb">
        <div style="flex:1;min-width:0">
          <div class="progress-label">
            <span><strong>${c.code}</strong> - ${c.title} <small style="color:var(--text-muted)">(${c.instructor} • ${c.units || 3} Units)</small></span>
            <span>${c.progress}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${c.progress}%"></div>
          </div>
          ${editableControls}
        </div>
      </div>
    `;
  }).join('');

  updateSummaryStats();
}

function renderCoursePolicies() {
  const container = document.getElementById('coursePoliciesList');
  if (!container) return;

  container.innerHTML = lmsState.courses.map(c => `
    <div class="syllabus-module" style="display:flex;gap:14px;align-items:flex-start">
      <img src="${c.image || 'assets/defaultbg.jpg'}" alt="${c.code}" class="course-cover-thumb">
      <div style="flex:1;min-width:0">
        <div class="syllabus-module-head">
          <div>
            <span class="badge badge-info">${c.code}</span>
            <strong style="margin-left:8px">${c.title}</strong>
          </div>
          <span class="badge badge-success">${c.units || 3} Units • ${c.instructor}</span>
        </div>
        <p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:4px"><strong>Announcement:</strong> ${c.announcements || 'Standard course schedule active.'}</p>
        <p style="font-size:0.82rem;color:var(--text-muted)"><strong>Grading & Late Policy:</strong> ${c.gradingPolicy || 'Standard institutional policy.'}</p>
      </div>
    </div>
  `).join('');
}

function updateCourseProgress(index, value) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  lmsState.courses[index].progress = clamped;
  saveLMSState(lmsState);
  renderProgress();
  showToast(`Updated ${lmsState.courses[index].code} progress to ${clamped}%.`);
}

/* Faculty Per-Course Customizer (including Course Image) */
function handleEditCourseImageUpload(input) {
  const file = input?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    draftEditCourseImageData = reader.result;
    const prev = document.getElementById('editCourseImagePreview');
    if (prev) prev.src = draftEditCourseImageData;
    showToast(`Loaded course image: ${file.name}`);
  };
  reader.readAsDataURL(file);
}

function handleNewCourseImageUpload(input) {
  const file = input?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    draftCourseImageData = reader.result;
    showToast(`Attached subject cover image: ${file.name}`);
  };
  reader.readAsDataURL(file);
}

function loadSelectedCourseCustomizer() {
  const select = document.getElementById('customCourseSelect');
  if (!select || lmsState.courses.length === 0) return;
  const code = select.value || lmsState.courses[0].code;
  const course = lmsState.courses.find(c => c.code === code) || lmsState.courses[0];
  select.value = course.code;

  draftEditCourseImageData = course.image || 'assets/defaultbg.jpg';
  const prev = document.getElementById('editCourseImagePreview');
  if (prev) prev.src = draftEditCourseImageData;

  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = Boolean(v); };

  setVal('editCourseTitle', course.title);
  setVal('editCourseInstructor', course.instructor);
  setVal('editCourseUnits', course.units || 3);
  setVal('editWeightQuiz', course.weights?.quiz ?? 25);
  setVal('editWeightLab', course.weights?.lab ?? 40);
  setVal('editWeightExam', course.weights?.exam ?? 35);
  setChk('editAllowLate', course.allowLateSubmissions);
  setVal('editLatePenalty', course.latePenaltyPerDay ?? 5);
  setVal('editGradingPolicy', course.gradingPolicy || '');
  setVal('editCourseAnnouncement', course.announcements || '');
}

function savePerCourseCustomization(e) {
  e.preventDefault();
  const code = document.getElementById('customCourseSelect').value;
  const course = lmsState.courses.find(c => c.code === code);
  if (!course) return;

  const q = Number(document.getElementById('editWeightQuiz').value) || 0;
  const l = Number(document.getElementById('editWeightLab').value) || 0;
  const ex = Number(document.getElementById('editWeightExam').value) || 0;

  if (q + l + ex !== 100) {
    showToast(`Grade weights must total 100% (currently ${q + l + ex}%).`);
    return;
  }

  course.title = document.getElementById('editCourseTitle').value.trim() || course.title;
  course.instructor = document.getElementById('editCourseInstructor').value.trim() || course.instructor;
  course.units = Number(document.getElementById('editCourseUnits').value) || 3;
  course.image = draftEditCourseImageData || course.image || 'assets/defaultbg.jpg';
  course.weights = { quiz: q, lab: l, exam: ex };
  course.allowLateSubmissions = document.getElementById('editAllowLate').checked;
  course.latePenaltyPerDay = Number(document.getElementById('editLatePenalty').value) || 0;
  course.gradingPolicy = document.getElementById('editGradingPolicy').value.trim();
  course.announcements = document.getElementById('editCourseAnnouncement').value.trim();

  course.grade = Math.round(
    (Number(course.quizScore) * (q / 100)) +
    (Number(course.labScore) * (l / 100)) +
    (Number(course.examScore) * (ex / 100))
  );

  saveLMSState(lmsState);
  renderAllModules();
  showToast(`Saved custom settings & image for ${course.code}!`);
}

function deleteSelectedCourse() {
  if (lmsState.courses.length <= 1) {
    showToast('At least one subject must remain in the LMS.');
    return;
  }
  const code = document.getElementById('customCourseSelect').value;
  lmsState.courses = lmsState.courses.filter(c => c.code !== code);
  saveLMSState(lmsState);
  renderAllModules();
  showToast(`Removed subject ${code}.`);
}

/* Assignments & Activities with Customizable Submission Mode (Attachment File / Text / Both) */
function renderAssignments() {
  const tbody = document.getElementById('assignmentsBody');
  if (!tbody) return;

  tbody.innerHTML = lmsState.assignments.map(a => {
    const statusBadge = a.status === 'Graded' ? 'badge-success' : a.status === 'Submitted' ? 'badge-info' : 'badge-warning';
    const modeLabel = a.submissionMode === 'file'
      ? 'File Attachment'
      : a.submissionMode === 'text'
        ? 'Custom Text'
        : 'File + Custom Text';

    const details = [];
    if (a.attachmentName) details.push(`📎 ${a.attachmentName}`);
    if (a.submissionText) details.push(`📝 "${a.submissionText.slice(0, 42)}${a.submissionText.length > 42 ? '...' : ''}"`);
    const subSummary = details.length ? `<div style="font-size:0.76rem;color:var(--text-muted);margin-top:4px">${details.join(' • ')}</div>` : '';

    const actionBtn = currentRole === 'teacher'
      ? `<button class="btn btn-primary btn-sm" onclick="gradeAssignment(${a.id})">${a.status === 'Graded' ? 'Edit Grade' : 'Grade'}</button>`
      : `<button class="btn btn-primary btn-sm" onclick="openSubmissionModal(${a.id})">${a.status === 'Pending' ? 'Submit Work' : 'Edit Submission'}</button>`;

    return `
      <tr>
        <td><strong>${a.course}</strong><br><span class="badge badge-info">${a.kind || 'Assignment'}</span></td>
        <td><strong>${a.title}</strong>${subSummary}</td>
        <td><span class="badge badge-info">${modeLabel}</span></td>
        <td>${a.due}</td>
        <td><span class="badge ${statusBadge}">${a.status}</span></td>
        <td><strong>${a.score}</strong></td>
        <td>${actionBtn}</td>
      </tr>
    `;
  }).join('');
}

function openSubmissionModal(id) {
  const item = lmsState.assignments.find(a => a.id === id);
  if (!item) return;
  activeSubmissionId = id;

  const box = document.getElementById('submissionWorkspace');
  if (!box) return;
  box.style.display = 'block';

  document.getElementById('subModalTitle').textContent = `${item.kind || 'Assignment'}: ${item.title} (${item.course})`;
  const mode = item.submissionMode || 'both';
  document.getElementById('subModalModeBadge').textContent = `Allowed Mode: ${mode === 'file' ? 'File Attachment' : mode === 'text' ? 'Custom Text' : 'File Attachment & Custom Text'}`;

  const textGroup = document.getElementById('subTextGroup');
  const fileGroup = document.getElementById('subFileGroup');
  if (textGroup) textGroup.style.display = (mode === 'text' || mode === 'both') ? 'block' : 'none';
  if (fileGroup) fileGroup.style.display = (mode === 'file' || mode === 'both') ? 'block' : 'none';

  document.getElementById('subTextInput').value = item.submissionText || '';
  document.getElementById('subCurrentFileLabel').textContent = item.attachmentName ? `Current file: ${item.attachmentName}` : 'No file attached yet.';
  document.getElementById('subFileInput').value = '';
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function closeSubmissionModal() {
  activeSubmissionId = null;
  const box = document.getElementById('submissionWorkspace');
  if (box) box.style.display = 'none';
}

function saveStudentSubmission(e) {
  e.preventDefault();
  if (!activeSubmissionId) return;
  const item = lmsState.assignments.find(a => a.id === activeSubmissionId);
  if (!item) return;

  const mode = item.submissionMode || 'both';
  const textVal = document.getElementById('subTextInput')?.value.trim() || '';
  const fileObj = document.getElementById('subFileInput')?.files?.[0];
  const fileName = fileObj ? fileObj.name : (item.attachmentName || '');

  if ((mode === 'text' || mode === 'both') && !textVal && !fileName) {
    showToast('Please enter your text response or attach a file.');
    return;
  }
  if (mode === 'file' && !fileName) {
    showToast('Please attach a file for this submission.');
    return;
  }

  item.submissionText = textVal;
  item.attachmentName = fileName;
  item.status = 'Submitted';
  saveLMSState(lmsState);
  renderAssignments();
  closeSubmissionModal();
  showToast(`Submitted "${item.title}"!`);
}

function createAssignment(e) {
  e.preventDefault();
  const course = document.getElementById('assignCourse').value;
  const kind = document.getElementById('assignKind')?.value || 'Assignment';
  const submissionMode = document.getElementById('assignSubMode')?.value || 'both';
  const title = document.getElementById('assignTitle').value.trim();
  const due = document.getElementById('assignDue').value;
  if (!title || !due) return;

  lmsState.assignments.unshift({
    id: Date.now(),
    course,
    kind,
    submissionMode,
    title,
    due,
    status: 'Pending',
    score: '-',
    submissionText: '',
    attachmentName: ''
  });
  saveLMSState(lmsState);
  renderAssignments();
  e.target.reset();
  showToast(`${kind} created with ${submissionMode.toUpperCase()} submission mode.`);
}

function gradeAssignment(id) {
  const item = lmsState.assignments.find(a => a.id === id);
  if (!item) return;
  const currentNum = parseInt(String(item.score).split('/')[0], 10);
  const defaultVal = Number.isFinite(currentNum) ? currentNum : 95;
  const input = prompt(`Enter score out of 100 for "${item.title}":`, String(defaultVal));
  if (input === null) return;
  const parsed = Math.max(0, Math.min(100, Number(input)));
  if (Number.isNaN(parsed)) {
    showToast('Please enter a valid number between 0 and 100.');
    return;
  }
  item.status = 'Graded';
  item.score = `${parsed}/100`;
  saveLMSState(lmsState);
  renderAssignments();
  showToast(`Graded "${item.title}" (${parsed}/100).`);
}

/* Customizable Answer Sheet & Advance Answer Forum (Faculty + Student) */
function toggleForumQuestionOptions() {
  const qType = document.getElementById('forumQType')?.value;
  const mcBox = document.getElementById('forumMcOptionsBox');
  if (mcBox) mcBox.style.display = qType === 'multiple_choice' ? 'block' : 'none';
}

function createForumQuestion(e) {
  e.preventDefault();
  const course = document.getElementById('forumCourseSelect').value;
  const type = document.getElementById('forumQType').value;
  const question = document.getElementById('forumQuestionInput').value.trim();
  const modelAnswer = document.getElementById('forumModelAnswer').value.trim();
  const explanation = document.getElementById('forumExplanation').value.trim();
  if (!question || !modelAnswer) return;

  let options = [];
  let correctOptionIndex = 0;
  if (type === 'multiple_choice') {
    const rawOpts = [
      document.getElementById('mcOpt0').value.trim(),
      document.getElementById('mcOpt1').value.trim(),
      document.getElementById('mcOpt2').value.trim(),
      document.getElementById('mcOpt3').value.trim()
    ].filter(Boolean);
    if (rawOpts.length < 2) {
      showToast('Please enter at least 2 multiple-choice options.');
      return;
    }
    options = rawOpts;
    correctOptionIndex = Math.min(Number(document.getElementById('mcCorrectIdx').value) || 0, options.length - 1);
  }

  lmsState.answerForum.unshift({
    id: Date.now(),
    course,
    type,
    question,
    options,
    correctOptionIndex,
    modelAnswer,
    explanation: explanation || 'Faculty reference answer key & reasoning.',
    studentResponses: []
  });

  saveLMSState(lmsState);
  renderAnswerForum();
  e.target.reset();
  toggleForumQuestionOptions();
  showToast('Published answer sheet item to Answer Forum!');
}

function submitForumAnswer(e, qId) {
  e.preventDefault();
  const item = lmsState.answerForum.find(q => q.id === qId);
  if (!item) return;
  const user = getCurrentUserProfile();

  let answerText = '';
  let isCorrect = true;

  if (item.type === 'multiple_choice') {
    const chosen = document.querySelector(`input[name="mc_q_${qId}"]:checked`);
    if (!chosen) {
      showToast('Please select a multiple-choice option.');
      return;
    }
    const chosenIdx = Number(chosen.value);
    answerText = item.options[chosenIdx];
    isCorrect = chosenIdx === Number(item.correctOptionIndex);
  } else {
    const inp = document.getElementById(`ans_q_${qId}`);
    answerText = inp?.value.trim() || '';
    if (!answerText) {
      showToast('Please type your answer before submitting.');
      return;
    }
  }

  item.studentResponses.push({
    studentName: user.name,
    answer: answerText,
    isCorrect,
    time: 'Just now'
  });

  saveLMSState(lmsState);
  renderAnswerForum();
  showToast(item.type === 'multiple_choice' ? (isCorrect ? 'Correct answer!' : 'Answer recorded — check faculty advance key.') : 'Answer posted to forum!');
}

function deleteForumQuestion(qId) {
  lmsState.answerForum = lmsState.answerForum.filter(q => q.id !== qId);
  saveLMSState(lmsState);
  renderAnswerForum();
  showToast('Removed forum item.');
}

function renderAnswerForum() {
  const container = document.getElementById('answerForumList');
  if (!container) return;

  container.innerHTML = lmsState.answerForum.map(q => {
    const typeBadge = q.type === 'multiple_choice' ? 'Multiple Choice Answer Sheet' : 'Open / Advance Answer Forum';

    let answerInputHtml = '';
    if (q.type === 'multiple_choice' && Array.isArray(q.options) && q.options.length > 0) {
      answerInputHtml = q.options.map((opt, idx) => {
        const keyMark = currentRole === 'teacher' && idx === Number(q.correctOptionIndex)
          ? ' <span class="badge badge-success">Answer Key</span>'
          : '';
        return `
          <label style="display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:0.86rem;cursor:pointer">
            <input type="radio" name="mc_q_${q.id}" value="${idx}">
            <span>${opt}</span>${keyMark}
          </label>
        `;
      }).join('');
    } else {
      answerInputHtml = `
        <div class="form-group" style="margin-bottom:8px">
          <input type="text" id="ans_q_${q.id}" class="form-control" style="width:100%" placeholder="Write your answer or discussion response...">
        </div>
      `;
    }

    const advanceKeyHtml = `
      <div class="syllabus-module" style="background:var(--bg-surface);margin-top:10px">
        <div style="font-size:0.8rem;font-weight:600;color:var(--accent)">Faculty Advance Answer Key & Discussion Guide</div>
        <div style="font-size:0.84rem;margin-top:4px"><strong>Model Answer:</strong> ${q.modelAnswer}</div>
        <div style="font-size:0.8rem;color:var(--text-muted);margin-top:2px"><strong>Explanation:</strong> ${q.explanation}</div>
      </div>
    `;

    const responsesHtml = (q.studentResponses || []).map(r => `
      <div style="padding:8px 10px;border-radius:var(--radius-sm);background:var(--bg-surface);border:1px solid var(--border-color);margin-top:6px;font-size:0.82rem">
        <strong>${r.studentName}</strong> <span style="color:var(--text-muted)">(${r.time})</span>
        ${q.type === 'multiple_choice' ? `<span class="badge ${r.isCorrect ? 'badge-success' : 'badge-warning'}" style="margin-left:6px">${r.isCorrect ? 'Correct' : 'Review Key'}</span>` : ''}
        <div style="margin-top:3px">${r.answer}</div>
      </div>
    `).join('');

    const delBtn = currentRole === 'teacher'
      ? `<button type="button" class="btn btn-outline btn-sm" onclick="deleteForumQuestion(${q.id})">Delete</button>`
      : '';

    return `
      <div class="syllabus-module">
        <div class="syllabus-module-head">
          <div>
            <span class="badge badge-info">${q.course}</span>
            <span class="badge badge-success" style="margin-left:6px">${typeBadge}</span>
          </div>
          ${delBtn}
        </div>
        <p style="font-weight:600;font-size:0.92rem;margin-bottom:10px">${q.question}</p>
        <form onsubmit="submitForumAnswer(event, ${q.id})">
          ${answerInputHtml}
          <button type="submit" class="btn btn-primary btn-sm" style="margin-top:4px">Submit Answer</button>
        </form>
        ${advanceKeyHtml}
        <div style="margin-top:10px">
          <strong style="font-size:0.8rem;color:var(--text-muted)">Forum Responses (${(q.studentResponses || []).length})</strong>
          ${responsesHtml || `<p style="font-size:0.8rem;color:var(--text-muted);margin-top:4px">No responses yet.</p>`}
        </div>
      </div>
    `;
  }).join('');
}

/* Tuition with GCash, PayMaya, ATM Card & Downloadable Receipt (PDF / Image) */
function togglePaymentAccountField() {
  const method = document.getElementById('payMethod')?.value || 'GCash';
  const lbl = document.getElementById('payAccountLabel');
  const inp = document.getElementById('payAccountNumber');
  if (!lbl || !inp) return;

  if (method === 'ATM Card') {
    lbl.textContent = 'ATM Card Number';
    inp.placeholder = 'e.g. 5412 7534 8910 2231';
  } else if (method === 'PayMaya') {
    lbl.textContent = 'PayMaya Mobile / Account No.';
    inp.placeholder = 'e.g. 0928 555 0192';
  } else {
    lbl.textContent = 'GCash Mobile Number';
    inp.placeholder = 'e.g. 0917 555 0148';
  }
}

function maskAccountNumber(raw) {
  const clean = (raw || '').replace(/\s+/g, '');
  if (clean.length <= 4) return clean || '••••';
  return `•••• •••• ${clean.slice(-4)}`;
}

function renderTuition() {
  const t = lmsState.tuition;
  const net = t.totalAssessment - t.scholarshipDiscount;
  const balance = Math.max(0, net - t.paidAmount);

  const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setEl('tuitionTotal', `₱${t.totalAssessment.toLocaleString()}`);
  setEl('tuitionDiscount', `-₱${t.scholarshipDiscount.toLocaleString()}`);
  setEl('tuitionPaid', `₱${t.paidAmount.toLocaleString()}`);
  setEl('tuitionBalance', `₱${balance.toLocaleString()}`);

  const tbody = document.getElementById('tuitionLedgerBody');
  if (tbody) {
    tbody.innerHTML = t.payments.map(p => `
      <tr>
        <td><strong>${p.ref}</strong></td>
        <td>${p.date}</td>
        <td>${p.method || 'GCash'} <small style="color:var(--text-muted)">(${p.accountMask || '••••'})</small></td>
        <td>${p.desc}</td>
        <td>₱${Number(p.amount).toLocaleString()}</td>
        <td><button type="button" class="btn btn-outline btn-sm" onclick="viewCopyReceipt('${p.ref}')">Copy Receipt</button></td>
      </tr>
    `).join('');
  }
}

function processTuitionPayment(e) {
  e.preventDefault();
  const method = document.getElementById('payMethod')?.value || 'GCash';
  const accountRaw = document.getElementById('payAccountNumber')?.value.trim() || '';
  const amount = Number(document.getElementById('payAmount').value);
  if (!amount || amount <= 0) return;

  const ref = `OR-${Math.floor(10000 + Math.random() * 90000)}`;
  const payment = {
    ref,
    date: '2026-11-30',
    desc: `Tuition Payment via ${method}`,
    method,
    accountMask: maskAccountNumber(accountRaw),
    amount
  };

  lmsState.tuition.paidAmount += amount;
  lmsState.tuition.payments.unshift(payment);
  saveLMSState(lmsState);
  renderTuition();
  e.target.reset();
  togglePaymentAccountField();
  viewCopyReceipt(ref);
  showToast(`Payment of ₱${amount.toLocaleString()} recorded via ${method}!`);
}

function viewCopyReceipt(ref) {
  const payment = lmsState.tuition.payments.find(p => p.ref === ref) || lmsState.tuition.payments[0];
  if (!payment) return;
  selectedReceiptRef = payment.ref;

  const user = getCurrentUserProfile();
  const box = document.getElementById('receiptCopyBox');
  if (!box) return;
  box.style.display = 'block';

  document.getElementById('rcptRef').textContent = payment.ref;
  document.getElementById('rcptStudent').textContent = `${user.name} (${user.id})`;
  document.getElementById('rcptDate').textContent = payment.date;
  document.getElementById('rcptMethod').textContent = `${payment.method || 'GCash'} (${payment.accountMask || '••••'})`;
  document.getElementById('rcptDesc').textContent = payment.desc;
  document.getElementById('rcptAmount').textContent = `₱${Number(payment.amount).toLocaleString()}.00`;
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function copyReceiptTextToClipboard() {
  const payment = lmsState.tuition.payments.find(p => p.ref === selectedReceiptRef) || lmsState.tuition.payments[0];
  if (!payment) return;
  const user = getCurrentUserProfile();
  const text = [
    'CLASSNOVA LMS — OFFICIAL TUITION PAYMENT RECEIPT',
    `Receipt No.: ${payment.ref}`,
    `Student: ${user.name} (${user.id})`,
    `Date: ${payment.date}`,
    `Payment Channel: ${payment.method || 'GCash'} (${payment.accountMask || '••••'})`,
    `Description: ${payment.desc}`,
    `Amount Paid: PHP ${Number(payment.amount).toLocaleString()}.00`
  ].join('\n');

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => { });
  }
  showToast('Copied receipt details!');
}

function downloadReceiptAsImage() {
  const payment = lmsState.tuition.payments.find(p => p.ref === selectedReceiptRef) || lmsState.tuition.payments[0];
  if (!payment) return;
  const user = getCurrentUserProfile();

  const canvas = document.createElement('canvas');
  canvas.width = 680;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0d9488';
  ctx.fillRect(0, 0, canvas.width, 74);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px Poppins, sans-serif';
  ctx.fillText('ClassNova LMS — Tuition Copy Receipt', 28, 46);

  ctx.fillStyle = '#111827';
  ctx.font = '16px Poppins, sans-serif';
  const lines = [
    `Receipt Reference: ${payment.ref}`,
    `Student Name & ID: ${user.name} (${user.id})`,
    `Date Issued: ${payment.date}`,
    `Payment Method: ${payment.method || 'GCash'} — ${payment.accountMask || '••••'}`,
    `Particulars: ${payment.desc}`,
    `Amount Paid: ₱${Number(payment.amount).toLocaleString()}.00`,
    'Status: VERIFIED STUDENT COPY'
  ];

  lines.forEach((line, idx) => {
    ctx.font = idx === 5 ? 'bold 20px Poppins, sans-serif' : '16px Poppins, sans-serif';
    ctx.fillText(line, 28, 120 + idx * 40);
  });

  const link = document.createElement('a');
  link.download = `ClassNova_Receipt_${payment.ref}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast(`Downloaded receipt image (${payment.ref}.png)!`);
}

function downloadReceiptAsPDF() {
  const payment = lmsState.tuition.payments.find(p => p.ref === selectedReceiptRef) || lmsState.tuition.payments[0];
  if (!payment) return;
  const user = getCurrentUserProfile();

  const printWin = window.open('', '_blank', 'width=720,height=540');
  if (!printWin) {
    showToast('Please allow pop-ups to save/print the PDF receipt.');
    return;
  }

  printWin.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Receipt ${payment.ref} - ClassNova LMS</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 36px; color: #111827; }
        .box { border: 2px solid #0d9488; border-radius: 10px; padding: 28px; max-width: 560px; margin: auto; }
        h1 { color: #0d9488; font-size: 22px; margin-top: 0; }
        .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
        .total { font-size: 18px; font-weight: bold; color: #0d9488; border-bottom: none; margin-top: 10px; }
        .foot { margin-top: 20px; font-size: 12px; color: #6b7280; }
      </style>
    </head>
    <body>
      <div class="box">
        <h1>ClassNova LMS — Student Copy Receipt</h1>
        <div class="row"><span>Receipt No.</span><strong>${payment.ref}</strong></div>
        <div class="row"><span>Student</span><span>${user.name} (${user.id})</span></div>
        <div class="row"><span>Date</span><span>${payment.date}</span></div>
        <div class="row"><span>Payment Method</span><span>${payment.method || 'GCash'} (${payment.accountMask || '••••'})</span></div>
        <div class="row"><span>Description</span><span>${payment.desc}</span></div>
        <div class="row total"><span>Amount Paid</span><span>₱${Number(payment.amount).toLocaleString()}.00</span></div>
        <div class="foot">Use "Save as PDF" in the print dialog to save this student copy receipt as a PDF file.</div>
      </div>
      <script>window.onload = function(){ window.print(); };<\/script>
    </body>
    </html>
  `);
  printWin.document.close();
  showToast('Opened printable PDF receipt view.');
}

/* Syllabus, Performance, Calendar, Scheduler, Todos & Notifications */
function renderSyllabus() {
  const container = document.getElementById('syllabusList');
  if (!container) return;

  const filterVal = document.getElementById('syllabusCourseFilter')?.value || 'ALL';
  const items = filterVal === 'ALL'
    ? lmsState.syllabus
    : lmsState.syllabus.filter(s => s.course === filterVal);

  if (items.length === 0) {
    container.innerHTML = `<p style="color:var(--text-muted)">No syllabus modules found for this subject.</p>`;
    return;
  }

  container.innerHTML = items.map(s => {
    const badgeCls = s.status === 'Completed' ? 'badge-success' : 'badge-info';
    const teacherBtns = currentRole === 'teacher'
      ? `<div style="display:flex;gap:8px;margin-top:8px">
           <button type="button" class="btn btn-outline btn-sm" onclick="toggleSyllabusStatus(${s.id})">Toggle Status</button>
           <button type="button" class="btn btn-outline btn-sm" onclick="deleteSyllabusItem(${s.id})">Remove</button>
         </div>`
      : '';
    return `
      <div class="syllabus-module">
        <div class="syllabus-module-head">
          <div>
            <span class="badge badge-info">${s.course}</span>
            <strong style="margin-left:8px">${s.topic}</strong>
          </div>
          <span class="badge ${badgeCls}">${s.status} • ${s.week}</span>
        </div>
        <p style="font-size:0.84rem;color:var(--text-secondary)"><strong>Learning Objectives:</strong> ${s.objectives}</p>
        ${teacherBtns}
      </div>
    `;
  }).join('');
}

function addSyllabusItem(e) {
  e.preventDefault();
  const course = document.getElementById('sylCourse').value;
  const week = document.getElementById('sylWeek').value.trim();
  const topic = document.getElementById('sylTopic').value.trim();
  const objectives = document.getElementById('sylObjectives').value.trim();
  if (!week || !topic) return;

  lmsState.syllabus.push({
    id: Date.now(),
    course,
    week,
    topic,
    objectives: objectives || 'Core subject competencies and lab exercises.',
    status: 'In Progress'
  });
  saveLMSState(lmsState);
  renderSyllabus();
  e.target.reset();
  showToast('Syllabus module added.');
}

function toggleSyllabusStatus(id) {
  const item = lmsState.syllabus.find(s => s.id === id);
  if (item) {
    item.status = item.status === 'Completed' ? 'In Progress' : 'Completed';
    saveLMSState(lmsState);
    renderSyllabus();
  }
}

function deleteSyllabusItem(id) {
  lmsState.syllabus = lmsState.syllabus.filter(s => s.id !== id);
  saveLMSState(lmsState);
  renderSyllabus();
}

function renderPerformanceCharts() {
  const canvas = document.getElementById('performanceCanvas');
  const breakdownBody = document.getElementById('subjectPerformanceBody');
  if (breakdownBody) {
    breakdownBody.innerHTML = lmsState.courses.map(c => {
      const w = c.weights || { quiz: 25, lab: 40, exam: 35 };
      const weighted = Math.round(
        (Number(c.quizScore) * (w.quiz / 100)) +
        (Number(c.labScore) * (w.lab / 100)) +
        (Number(c.examScore) * (w.exam / 100))
      );
      return `
        <tr>
          <td><strong>${c.code}</strong> — ${c.title}</td>
          <td>${c.quizScore}% <small style="color:var(--text-muted)">(${w.quiz}%)</small></td>
          <td>${c.labScore}% <small style="color:var(--text-muted)">(${w.lab}%)</small></td>
          <td>${c.examScore}% <small style="color:var(--text-muted)">(${w.exam}%)</small></td>
          <td><span class="badge badge-success">${weighted}%</span></td>
        </tr>
      `;
    }).join('');
  }

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? '#e5e7eb' : '#1f2937';
  const gridColor = isDark ? '#374151' : '#e5e7eb';
  const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#0d9488';

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const courses = lmsState.courses;
  const barWidth = 58;
  const gap = 46;
  const startX = 65;
  const baseY = 210;
  const maxH = 160;

  ctx.strokeStyle = gridColor;
  ctx.fillStyle = textColor;
  ctx.font = '12px Poppins, sans-serif';
  [0, 25, 50, 75, 100].forEach(val => {
    const y = baseY - (val / 100) * maxH;
    ctx.beginPath();
    ctx.moveTo(45, y);
    ctx.lineTo(canvas.width - 20, y);
    ctx.stroke();
    ctx.fillText(`${val}%`, 10, y + 4);
  });

  courses.forEach((c, i) => {
    const w = c.weights || { quiz: 25, lab: 40, exam: 35 };
    const score = Math.round(
      (Number(c.quizScore) * (w.quiz / 100)) +
      (Number(c.labScore) * (w.lab / 100)) +
      (Number(c.examScore) * (w.exam / 100))
    );
    const x = startX + i * (barWidth + gap);
    const h = (score / 100) * maxH;
    const y = baseY - h;

    ctx.fillStyle = accentColor;
    ctx.fillRect(x, y, barWidth, h);

    ctx.fillStyle = textColor;
    ctx.fillText(`${score}%`, x + 12, y - 8);
    ctx.fillText(c.code, x + 6, baseY + 20);
  });
}

function updateSubjectScores(e) {
  e.preventDefault();
  const code = document.getElementById('scoreCourseSelect').value;
  const quiz = Number(document.getElementById('scoreQuiz').value);
  const lab = Number(document.getElementById('scoreLab').value);
  const exam = Number(document.getElementById('scoreExam').value);

  const course = lmsState.courses.find(c => c.code === code);
  if (course) {
    const w = course.weights || { quiz: 25, lab: 40, exam: 35 };
    course.quizScore = quiz;
    course.labScore = lab;
    course.examScore = exam;
    course.grade = computeCourseWeightedGrade(course);
    saveLMSState(lmsState);
    updateSummaryStats();
    renderPerformanceCharts();
    showToast(`Saved weighted scores for ${code} (${course.grade}%).`);
  }
}

function renderCalendar() {
  const grid = document.getElementById('calendarGrid');
  if (!grid) return;
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let html = days.map(d => `<div class="cal-day-header">${d}</div>`).join('');
  for (let i = 0; i < 2; i++) html += `<div class="cal-cell" style="opacity:0.4"></div>`;

  for (let day = 1; day <= 31; day++) {
    const dayEvents = lmsState.events
      .map((ev, idx) => ({ ev, idx }))
      .filter(({ ev }) => Number(ev.day) === day);
    const evHtml = dayEvents.map(({ ev, idx }) => {
      const safeTitle = escapeHtml(ev.title);
      const delHandler = currentRole === 'teacher' ? ` onclick="deleteCalendarEvent(${idx})"` : '';
      const delHint = currentRole === 'teacher' ? ' (Click to remove)' : '';
      return `<div class="cal-event" title="${safeTitle}${delHint}"${delHandler}>${safeTitle}</div>`;
    }).join('');
    html += `<div class="cal-cell"><strong>${day}</strong>${evHtml}</div>`;
  }
  grid.innerHTML = html;
}


function deleteCalendarEvent(index) {
  if (currentRole !== 'teacher') return;
  if (index < 0 || index >= lmsState.events.length) return;
  const removed = lmsState.events[index];
  lmsState.events.splice(index, 1);
  saveLMSState(lmsState);
  renderCalendar();
  showToast(`Removed event "${removed.title}".`);
}

function addCalendarEvent(e) {
  e.preventDefault();
  const day = Number(document.getElementById('eventDay').value);
  const title = document.getElementById('eventTitle').value.trim();
  if (!day || !title) return;
  lmsState.events.push({ day, title, type: 'custom' });
  saveLMSState(lmsState);
  renderCalendar();
  e.target.reset();
  showToast('Calendar event saved.');
}

function generateAutoSchedule(e) {
  e.preventDefault();
  const windowPref = document.getElementById('schedWindow').value;
  const hoursPerDay = Number(document.getElementById('schedHours').value) || 2;
  const subjects = lmsState.courses.map(c => `${c.code}: ${c.title}`);
  const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const startHour = windowPref === 'morning' ? 8 : windowPref === 'afternoon' ? 13 : 18;
  const tbody = document.getElementById('generatedScheduleBody');
  if (!tbody) return;

  tbody.innerHTML = weekdays.map((day, idx) => {
    const subj = subjects[idx % subjects.length];
    const endHour = startHour + hoursPerDay;
    return `
      <tr>
        <td><strong>${day}</strong></td>
        <td>${String(startHour).padStart(2, '0')}:00 - ${String(endHour).padStart(2, '0')}:00</td>
        <td>${subj}</td>
        <td><span class="badge badge-info">50m Focus / 10m Break</span></td>
      </tr>
    `;
  }).join('');
  showToast('Timetable generated!');
}

function renderTodos() {
  const list = document.getElementById('todoListBody');
  if (!list) return;
  list.innerHTML = lmsState.todos.map(t => {
    const badgeClass = t.priority === 'High' ? 'badge-danger' : t.priority === 'Medium' ? 'badge-warning' : 'badge-info';
    return `
      <tr>
        <td><input type="checkbox" ${t.done ? 'checked' : ''} onchange="toggleTodo(${t.id})"></td>
        <td style="text-decoration:${t.done ? 'line-through' : 'none'}; opacity:${t.done ? 0.6 : 1}">${t.text}</td>
        <td><span class="badge ${badgeClass}">${t.priority}</span></td>
        <td>${t.due}</td>
        <td><button class="btn btn-outline btn-sm" onclick="deleteTodo(${t.id})">Delete</button></td>
      </tr>
    `;
  }).join('');
}

function addTodoItem(e) {
  e.preventDefault();
  const text = document.getElementById('todoText').value.trim();
  const priority = document.getElementById('todoPriority').value;
  const due = document.getElementById('todoDue').value || '2026-12-10';
  if (!text) return;
  lmsState.todos.unshift({ id: Date.now(), text, priority, due, done: false });
  saveLMSState(lmsState);
  renderTodos();
  e.target.reset();
  showToast('Task added.');
}

function toggleTodo(id) {
  const item = lmsState.todos.find(t => t.id === id);
  if (item) item.done = !item.done;
  saveLMSState(lmsState);
  renderTodos();
}

function deleteTodo(id) {
  lmsState.todos = lmsState.todos.filter(t => t.id !== id);
  saveLMSState(lmsState);
  renderTodos();
}

function toggleNotifications() {
  document.getElementById('notifDropdown')?.classList.toggle('open');
}

function renderNotifications() {
  const list = document.getElementById('notifList');
  const badge = document.getElementById('notifCount');
  if (!list || !badge) return;
  const unreadCount = lmsState.notifications.filter(n => n.unread).length;
  badge.textContent = unreadCount;
  badge.style.display = unreadCount > 0 ? 'flex' : 'none';

  list.innerHTML = lmsState.notifications.map(n => `
    <div class="notif-item ${n.unread ? 'unread' : ''}">
      <div>${n.text}</div>
      <small style="color:var(--text-muted)">${n.time}</small>
    </div>
  `).join('');
}

function markAllNotificationsRead() {
  lmsState.notifications.forEach(n => n.unread = false);
  saveLMSState(lmsState);
  renderNotifications();
  showToast('All notifications marked read.');
}

/* Faculty Customization Controls */
function renderFeatureToggles() {
  const wrap = document.getElementById('featureTogglesContainer');
  if (!wrap) return;
  const labels = {
    showProgress: 'Student Progress Percentage',
    showAssignments: 'Assignments & Activities',
    showSyllabus: 'Course Syllabus Module',
    showCalendar: 'School Calendar',
    showScheduler: 'Automated Study Scheduler',
    showTodos: 'Student To-Do List',
    showPerformance: 'Subject Performance Data',
    showTuition: 'School Tuition Data'
  };

  wrap.innerHTML = Object.entries(labels).map(([key, label]) => `
    <div class="custom-toggle-row">
      <span><strong>${label}</strong></span>
      <input type="checkbox" ${lmsState.studentFeatures[key] ? 'checked' : ''} onchange="toggleStudentFeature('${key}', this.checked)">
    </div>
  `).join('');
}

function toggleStudentFeature(key, enabled) {
  lmsState.studentFeatures[key] = enabled;
  saveLMSState(lmsState);
  showToast('Updated student portal module visibility.');
}

function savePortalCustomization(e) {
  e.preventDefault();
  const semVal = document.getElementById('customSemesterInput').value.trim();
  if (semVal) lmsState.semesterLabel = semVal;
  saveLMSState(lmsState);
  applyRoleAndCustomizations();
  showToast('LMS academic term & customization saved.');
}

function addNewSubject(e) {
  e.preventDefault();
  const code = document.getElementById('newSubjCode').value.trim().toUpperCase();
  const title = document.getElementById('newSubjTitle').value.trim();
  const instructor = document.getElementById('newSubjInst').value.trim() || 'Faculty Member';
  const units = Number(document.getElementById('newSubjUnits')?.value) || 3;
  if (!code || !title) return;

  lmsState.courses.push({
    code,
    title,
    instructor,
    units,
    image: draftCourseImageData || 'assets/defaultbg.jpg',
    progress: 50,
    grade: 90,
    quizScore: 90,
    labScore: 90,
    examScore: 90,
    weights: { quiz: 25, lab: 40, exam: 35 },
    allowLateSubmissions: true,
    latePenaltyPerDay: 5,
    gradingPolicy: 'Standard course grading policy.',
    announcements: 'Welcome to the course!'
  });
  draftCourseImageData = 'assets/defaultbg.jpg';
  saveLMSState(lmsState);
  renderAllModules();
  e.target.reset();
  showToast(`Added subject ${code} - ${title}.`);
}

function populateCourseSelectors() {
  const selects = ['sylCourse', 'syllabusCourseFilter', 'scoreCourseSelect', 'assignCourse', 'customCourseSelect', 'forumCourseSelect'];
  selects.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const prev = el.value;
    const prefix = id === 'syllabusCourseFilter' ? '<option value="ALL">All Subjects</option>' : '';
    el.innerHTML = prefix + lmsState.courses.map(c => `<option value="${c.code}">${c.code} - ${c.title}</option>`).join('');
    if (prev && Array.from(el.options).some(o => o.value === prev)) {
      el.value = prev;
    }
  });
}

function renderTeacherRoster() {
  const tbody = document.getElementById('teacherRosterBody');
  if (!tbody) return;
  tbody.innerHTML = lmsState.studentsRoster.map((s, idx) => {
    const avg = ((Number(s.cs301) + Number(s.it204) + Number(s.cs312) + Number(s.ent101)) / 4).toFixed(1);
    return `
      <tr>
        <td><strong>${escapeHtml(s.id)}</strong></td>
        <td>${escapeHtml(s.name)}</td>
        <td>${escapeHtml(s.section)}</td>
        <td><input type="number" min="0" max="100" value="${s.cs301}" class="inline-edit-input" style="width:68px" onchange="updateRosterGrade(${idx}, 'cs301', this.value)">%</td>
        <td><input type="number" min="0" max="100" value="${s.it204}" class="inline-edit-input" style="width:68px" onchange="updateRosterGrade(${idx}, 'it204', this.value)">%</td>
        <td><input type="number" min="0" max="100" value="${s.cs312}" class="inline-edit-input" style="width:68px" onchange="updateRosterGrade(${idx}, 'cs312', this.value)">%</td>
        <td><input type="number" min="0" max="100" value="${s.ent101}" class="inline-edit-input" style="width:68px" onchange="updateRosterGrade(${idx}, 'ent101', this.value)">%</td>
        <td><strong>${avg}%</strong></td>
      </tr>
    `;
  }).join('');
}

function updateRosterGrade(studentIdx, field, val) {
  const student = lmsState.studentsRoster[studentIdx];
  if (!student) return;
  const clamped = Math.max(0, Math.min(100, Number(val) || 0));
  student[field] = clamped;
  saveLMSState(lmsState);
  renderTeacherRoster();
  showToast(`Updated ${student.name}'s ${field.toUpperCase()} grade to ${clamped}%.`);
}

function handleResetDefaults() {
  lmsState = resetLMSState();
  applyRoleAndCustomizations();
  renderAllModules();
  showToast('LMS data restored to default state.');
}