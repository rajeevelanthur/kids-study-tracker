/**
 * Kids Study Tracker - Modular Teacher & Classroom Hub
 * Plug-and-play module controlled by data/classroom-config.json
 */

var activeTeacherClassroomId = null;
var activeTeacherTab = 'overview'; // 'overview' | 'students' | 'tasks' | 'notices' | 'reports' | 'analytics' | 'classrooms'
var teacherClassroomsSubTab = 'active'; // 'active' | 'archived'
var teacherStudentSearch = '';
var teacherParentCardSearch = '';
var teacherParentCardStatusFilter = 'all'; // 'all' | 'awaiting' | 'signed'
var teacherTaskViewMode = 'grouped'; // 'grouped' | 'student'
var teacherTaskWeekScope = 'active_week'; // 'active_week' | 'due_today' | 'overdue' | 'completed_week' | 'all_history'
var teacherTaskStudentFilter = '';
var teacherTaskStatusFilter = 'all'; // 'all' | 'pending' | 'submitted' | 'completed'
var teacherActivityChartMode = 'this_week'; // 'this_week' | 'last_7_days'
var teacherActivitySelectedDay = '';
var teacherReportSubTab = 'tasks_log'; // 'tasks_log' | 'students' | 'assignments' | 'parent_cards'
var teacherReportDatePreset = 'this_month'; // 'this_week' | 'this_month' | 'all_time' | 'custom'
var teacherReportStartDate = '';
var teacherReportEndDate = '';
var teacherReportStudentFilter = '';
var teacherReportSubjectFilter = '';
var teacherReportStatusFilter = 'all';
var teacherReportSearch = '';
var teacherReportRowLimit = 25; // 25 | 50 | 0 (all)

function exitTeacherMode() {
  if (typeof isTeacherMode !== 'undefined') {
    isTeacherMode = false;
  }
  if (typeof renderApp === 'function') renderApp();
}

function selectTeacherClassroom(classroomId) {
  activeTeacherClassroomId = classroomId;
  renderApp();
}

function switchClassroomFromSheet(classroomId) {
  const modal = document.getElementById('classroom-switcher-sheet-modal');
  if (modal) modal.remove();
  selectTeacherClassroom(classroomId);
}


function getTeacherPageHeading(tab) {
  switch (tab) {
    case 'classrooms': return '🏫 My Classrooms';
    case 'students': return 'Students Directory';
    case 'tasks': return 'Task Manager';
    case 'notices': return 'Notices & Materials';
    case 'reports': return 'Parent Progress Cards';
    case 'analytics': return 'Classroom Reports';
    case 'help': return 'Help & User Guide';
    case 'support': return 'Contact Support';
    default: return 'Dashboard & Widgets';
  }
}

function switchTeacherHubTab(tab) {
  activeTeacherTab = tab;
  if (typeof toggleMobileSidebar === 'function') {
    toggleMobileSidebar(false);
  }
  renderApp();
}


function handleTeacherApproveEnrollment(enrollmentId) {
  store.approveEnrollment(enrollmentId);
  renderApp();
}

function handleTeacherRemoveEnrollment(enrollmentId, studentName) {
  showClassroomDialog({
    icon: '🚪',
    iconBg: '#fef2f2',
    title: 'Remove Student?',
    message: `Remove ${studentName} from this classroom? They can request to join again later if needed.`,
    confirmText: 'Remove Student',
    danger: true,
    onConfirm: () => {
      store.rejectOrRemoveEnrollment(enrollmentId);
      if (typeof showToast === 'function') showToast(`Removed ${studentName} from classroom.`, 'success');
      renderApp();
    }
  });
}


function handlePostTeacherNotice(e) {
  e.preventDefault();
  const currentUser = store.getCurrentUser();
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!currentUser || !cls) return;

  const form = e.target;
  const msgInput = (form && form.querySelector('[name="noticeMessage"]')) || document.getElementById('teacher-quick-notice-msg');
  const linkInput = (form && form.querySelector('[name="noticeLink"]')) || document.getElementById('teacher-quick-notice-link');
  const message = msgInput ? msgInput.value.trim() : '';
  const attachmentUrl = linkInput ? linkInput.value.trim() : '';

  if (!message) return;
  if (attachmentUrl && !isAllowedAttachmentDomain(attachmentUrl)) {
    showToast('Please use a valid Google Drive, Docs, YouTube, Dropbox, or OneDrive URL.', 'warning');
    return;
  }

  store.addClassroomNotice({
    classroomId: cls.id,
    teacherId: currentUser.id,
    teacherName: currentUser.name,
    message,
    attachmentUrl
  });
  if (typeof showToast === 'function') {
    showToast('📢 Notice posted to classroom!', 'success');
  }
  renderApp();
}

function renderTeacherNoticesTab(notices) {
  const sortedNotices = [...(notices || [])].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  return `
    <div style="display:flex;flex-direction:column;gap:14px;">
      <!-- Create Notice Form -->
      <div style="border:1px solid #c7d2fe;background:#eef2ff;border-radius:14px;padding:14px 16px;">
        <div style="font-size:14px;font-weight:800;color:#3730a3;margin-bottom:8px;">✍️ Post New Notice / Study Material</div>
        <form onsubmit="handlePostTeacherNotice(event)" style="display:flex;flex-direction:column;gap:8px;">
          <textarea name="noticeMessage" required rows="3" placeholder="Write your notice or announcement here... (Any https:// link pasted here will automatically become clickable!)" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #c7d2fe;border-radius:10px;font-size:13px;font-family:inherit;background:#fff;color:var(--text-main);resize:vertical;line-height:1.45;"></textarea>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <input name="noticeLink" type="url" placeholder="Optional Google Drive / YouTube / Study Material URL (https://...)" style="flex:1;min-width:220px;height:38px;box-sizing:border-box;padding:0 12px;border:1px solid #c7d2fe;border-radius:10px;font-size:12.5px;font-family:inherit;background:#fff;color:var(--text-main);">
            <button type="submit" class="btn btn-primary" style="height:38px;padding:0 18px;font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:6px;">📢 Post Notice</button>
          </div>
        </form>
      </div>

      <!-- Notices List -->
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div style="font-size:13.5px;font-weight:800;color:var(--text-main);">📢 Classroom Notices (${sortedNotices.length})</div>
        ${sortedNotices.length === 0 ? `
          <div style="font-size:13px;color:var(--text-muted);padding:16px;text-align:center;border:1px dashed var(--border-color);border-radius:12px;">No notices posted yet. Use the box above to post your first notice!</div>
        ` : sortedNotices.map((n, idx) => {
          const isLatest = idx === 0;
          const dateLabel = n.createdAt ? new Date(n.createdAt).toLocaleString() : 'Recently';
          return `
            <div style="border:${isLatest ? '2px solid #f59e0b' : '1px solid var(--border-color)'};background:${isLatest ? '#fffbeb' : 'var(--bg-surface-alt)'};border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px;">
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  ${isLatest ? `<span style="font-size:10.5px;font-weight:900;background:#f59e0b;color:#fff;padding:3px 9px;border-radius:99px;letter-spacing:0.4px;">🆕 LATEST</span>` : ''}
                  <span style="font-size:11.5px;font-weight:800;background:${isLatest ? '#fef3c7' : 'var(--bg-surface)'};color:${isLatest ? '#92400e' : 'var(--text-main)'};border:1px solid ${isLatest ? '#fde68a' : 'var(--border-color)'};padding:3px 9px;border-radius:8px;">📅 ${escapeHtml(dateLabel)}</span>
                </div>
                ${n.teacherName ? `<span style="font-size:11px;font-weight:700;color:var(--text-muted);">🧑‍🏫 ${escapeHtml(n.teacherName)}</span>` : ''}
              </div>

              <div style="background:#fff;border:1px solid ${isLatest ? '#fde68a' : 'var(--border-color)'};border-radius:10px;padding:11px 13px;font-size:13.5px;font-weight:600;color:var(--text-main);line-height:1.5;">
                ${linkifyNoticeText(n.message)}
              </div>

              ${n.attachmentUrl ? `
                <div>
                  <a href="${escapeHtml(n.attachmentUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:8px;background:#eef2ff;border:1px solid #c7d2fe;color:#4f46e5;font-size:12px;font-weight:800;text-decoration:none;">
                    📎 Open Study Material ↗
                  </a>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}


function exportClassroomCsv() {
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!cls) return;
  const students = store.getClassroomEnrollments(cls.id, 'active');
  const tasks = store.getTasksForClassroom(cls.id);
  const rows = [['Student Name', 'Parent Name', 'Tasks Assigned', 'Tasks Completed', 'Completion %', 'Classroom Points']];

  students.forEach(s => {
    const stTasks = tasks.filter(t => t.childId === s.studentId);
    const done = stTasks.filter(t => t.status === 'completed');
    const pts = done.reduce((sum, t) => sum + Number(t.points || 0), 0);
    const pct = stTasks.length > 0 ? Math.round((done.length / stTasks.length) * 100) : 0;
    rows.push([s.studentName, s.parentName, stTasks.length, done.length, `${pct}%`, pts]);
  });

  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${cls.code || 'classroom'}_report.csv`;
  link.click();
}


function toggleTeacherStudentDropdown(forceState = null) {
  const menu = document.getElementById('teacher-student-dropdown-menu');
  if (!menu) return;
  const shouldOpen = forceState !== null ? forceState : menu.style.display === 'none';
  menu.style.display = shouldOpen ? 'flex' : 'none';
  if (shouldOpen) {
    const inp = document.getElementById('teacher-student-dropdown-search');
    if (inp) setTimeout(() => inp.focus(), 30);
  }
}

function filterTeacherStudentDropdown(query) {
  const q = (query || '').trim().toLowerCase();
  document.querySelectorAll('.teacher-student-dd-item').forEach(el => {
    const label = (el.dataset.label || '').toLowerCase();
    el.style.display = !q || label.includes(q) ? 'flex' : 'none';
  });
}

function filterTeacherStudentsList(query) {
  teacherStudentSearch = query || '';
  const q = teacherStudentSearch.trim().toLowerCase();
  let visibleCount = 0;
  document.querySelectorAll('.teacher-student-card').forEach(card => {
    const haystack = (card.dataset.search || '').toLowerCase();
    const show = !q || haystack.includes(q);
    card.style.display = show ? 'flex' : 'none';
    if (show) visibleCount++;
  });
  const emptyEl = document.getElementById('teacher-students-empty');
  if (emptyEl) {
    emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
  }
}

function filterTeacherParentCardsList(query) {
  if (query !== undefined) teacherParentCardSearch = query;
  const q = (teacherParentCardSearch || '').trim().toLowerCase();
  let visibleCount = 0;
  document.querySelectorAll('.teacher-parent-card-item').forEach(card => {
    const haystack = (card.dataset.search || '').toLowerCase();
    const cardStatus = card.dataset.status || 'awaiting';
    const matchesStatus = teacherParentCardStatusFilter === 'all' || cardStatus === teacherParentCardStatusFilter;
    const matchesSearch = !q || haystack.includes(q);
    const show = matchesStatus && matchesSearch;
    card.style.display = show ? 'flex' : 'none';
    if (show) visibleCount++;
  });
  const emptyEl = document.getElementById('teacher-parent-cards-empty');
  if (emptyEl) {
    emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
  }
}

function handleTeacherReportSearchInput(inputEl) {
  const pos = inputEl ? inputEl.selectionStart : null;
  teacherReportSearch = inputEl ? inputEl.value : '';
  renderApp();
  const nextInput = document.getElementById('teacher-report-search-input');
  if (nextInput) {
    nextInput.focus();
    if (pos !== null && typeof nextInput.setSelectionRange === 'function') {
      nextInput.setSelectionRange(pos, pos);
    }
  }
}

function selectTeacherStudentFromDropdown(studentId) {
  teacherTaskStudentFilter = studentId || '';
  const menu = document.getElementById('teacher-student-dropdown-menu');
  if (menu) menu.style.display = 'none';
  renderApp();
}

function filterClassroomTasksByReportDate(tasks) {
  if (!Array.isArray(tasks)) return [];
  const now = new Date();
  let startStr = '';
  let endStr = '';

  if (teacherReportDatePreset === 'this_week') {
    const day = now.getDay();
    const diffToMon = (day === 0 ? -6 : 1 - day);
    const mon = new Date(now);
    mon.setDate(now.getDate() + diffToMon);
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    startStr = getFormattedDate(mon);
    endStr = getFormattedDate(sun);
  } else if (teacherReportDatePreset === 'this_month') {
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    startStr = getFormattedDate(first);
    endStr = getFormattedDate(last);
  } else if (teacherReportDatePreset === 'custom') {
    startStr = teacherReportStartDate || '';
    endStr = teacherReportEndDate || '';
  } else {
    return tasks;
  }

  return tasks.filter(t => {
    const d = t.date || (t.createdAt ? t.createdAt.slice(0, 10) : '');
    if (!d) return true;
    if (startStr && d < startStr) return false;
    if (endStr && d > endStr) return false;
    return true;
  });
}

function getFilteredClassroomReportTasks(tasks) {
  let list = filterClassroomTasksByReportDate(tasks);
  if (teacherReportStudentFilter) {
    list = list.filter(t => t.childId === teacherReportStudentFilter);
  }
  if (teacherReportSubjectFilter) {
    list = list.filter(t => (t.subjectName || 'General') === teacherReportSubjectFilter);
  }
  if (teacherReportStatusFilter === 'completed') {
    list = list.filter(t => t.status === 'completed');
  } else if (teacherReportStatusFilter === 'submitted') {
    list = list.filter(t => t.status === 'submitted');
  } else if (teacherReportStatusFilter === 'pending') {
    list = list.filter(t => t.status !== 'completed' && t.status !== 'submitted');
  }
  if (teacherReportSearch.trim()) {
    const q = teacherReportSearch.trim().toLowerCase();
    list = list.filter(t =>
      (t.title || '').toLowerCase().includes(q) ||
      (t.description || '').toLowerCase().includes(q) ||
      (t.subjectName || '').toLowerCase().includes(q)
    );
  }
  return list;
}

function downloadCsvRows(filename, rows) {
  const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

function exportActiveClassroomReportCsv() {
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!cls) return;
  const code = cls.code || 'classroom';
  const filteredTasks = getFilteredClassroomReportTasks(store.getTasksForClassroom(cls.id));

  if (teacherReportSubTab === 'tasks_log') {
    const rows = [['Due Date', 'Student', 'Subject', 'Task Title', 'Description', 'Category', 'Points', 'Status', 'Teacher Remarks']];
    filteredTasks.forEach(t => {
      const st = store.getUserById(t.childId);
      rows.push([
        t.date || '',
        st ? st.name : 'Student',
        t.subjectName || '',
        t.title || '',
        t.description || '',
        t.taskTypeName || t.category || '',
        t.points || 10,
        t.status || 'pending',
        t.teacherRemarks || ''
      ]);
    });
    downloadCsvRows(`${code}_detailed_tasks_log.csv`, rows);
    if (typeof showToast === 'function') showToast('⬇️ Detailed Tasks CSV exported!', 'success');
    return;
  }

  if (teacherReportSubTab === 'assignments') {
    exportClassroomTaskCsv();
    return;
  }

  if (teacherReportSubTab === 'parent_cards') {
    const reports = store.getClassroomReports(cls.id);
    const rows = [['Sent Date', 'Student', 'Period', 'Completed', 'Total', 'Completion %', 'Points', 'Teacher Remarks', 'Parent Sign-Off']];
    reports.forEach(r => {
      const st = r.stats || {};
      rows.push([
        r.createdAt ? r.createdAt.slice(0, 10) : '',
        r.studentName || '',
        r.periodLabel || '',
        st.completedTasks ?? '',
        st.totalTasks ?? '',
        st.completionPct !== undefined ? `${st.completionPct}%` : '',
        st.earnedPoints ?? 0,
        r.remarks || '',
        r.acknowledgedByParent ? 'Signed' : 'Awaiting Sign-Off'
      ]);
    });
    downloadCsvRows(`${code}_parent_cards_log.csv`, rows);
    if (typeof showToast === 'function') showToast('⬇️ Parent Cards CSV exported!', 'success');
    return;
  }

  exportClassroomCsv();
}

function exportClassroomTaskCsv() {
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!cls) return;
  const tasks = filterClassroomTasksByReportDate(store.getTasksForClassroom(cls.id));
  const groups = getGroupedClassroomAssignments(tasks);
  const rows = [['Task Title', 'Subject', 'Category', 'Due Date', 'Points', 'Assigned', 'Completed', 'Review', 'Pending', 'Completion %']];

  groups.forEach(g => {
    const t = g.sample;
    const pct = g.total > 0 ? Math.round((g.completed / g.total) * 100) : 0;
    rows.push([
      t.title,
      t.subjectName || '',
      t.taskTypeName || t.category || '',
      t.date || '',
      t.points || 10,
      g.total,
      g.completed,
      g.submitted,
      g.pending,
      `${pct}%`
    ]);
  });

  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${cls.code || 'classroom'}_tasks_report.csv`;
  link.click();
  if (typeof showToast === 'function') showToast('⬇️ Task-wise CSV exported!', 'success');
}

function copyClassroomWhatsAppSummary() {
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!cls) return;
  const students = store.getClassroomEnrollments(cls.id, 'active');
  const tasks = filterClassroomTasksByReportDate(store.getTasksForClassroom(cls.id));
  const doneCount = tasks.filter(t => t.status === 'completed').length;
  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  const lines = [
    `🏫 *${cls.name}* (${cls.code}) - Class Report`,
    `📅 Period: ${teacherReportDatePreset.replace('_', ' ').toUpperCase()}`,
    `👥 Students: ${students.length} | 📝 Tasks: ${tasks.length} | ✅ Completed: ${doneCount} (${pct}%)`,
    '',
    '*Top Student Progress:*'
  ];
  students.slice(0, 10).forEach((s, idx) => {
    const stTasks = tasks.filter(t => t.childId === s.studentId);
    const stDone = stTasks.filter(t => t.status === 'completed').length;
    const stPct = stTasks.length > 0 ? Math.round((stDone / stTasks.length) * 100) : 0;
    lines.push(`${idx + 1}. ${s.studentName}: ${stDone}/${stTasks.length} (${stPct}%)`);
  });

  const summary = lines.join('\n');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(summary).then(() => {
      if (typeof showToast === 'function') showToast('💬 WhatsApp Class Summary copied!', 'success');
    }).catch(() => {
      showClassroomDialog({
        icon: '💬',
        title: 'WhatsApp Class Summary',
        inputLabel: 'Copy Summary Text',
        inputDefault: summary,
        confirmText: 'Done',
        showCancel: false
      });
    });
  }
}

function renderClassroomReportsCenter(activeCls, activeStudents, clsTasks, reports) {
  const dateFilteredTasks = filterClassroomTasksByReportDate(clsTasks);
  const filteredTasks = getFilteredClassroomReportTasks(clsTasks);
  const doneTasks = filteredTasks.filter(t => t.status === 'completed');
  const reviewTasks = filteredTasks.filter(t => t.status === 'submitted');
  const pendingTasks = filteredTasks.filter(t => t.status !== 'completed' && t.status !== 'submitted');
  const periodPct = filteredTasks.length > 0 ? Math.round((doneTasks.length / filteredTasks.length) * 100) : 0;
  const totalEarnedPts = doneTasks.reduce((sum, t) => sum + Number(t.points || 0), 0);

  const uniqueSubjects = Array.from(new Set(dateFilteredTasks.map(t => t.subjectName || 'General'))).sort();
  const visibleTasks = teacherReportRowLimit > 0 ? filteredTasks.slice(0, teacherReportRowLimit) : filteredTasks;

  // Student-wise rows (respecting date range)
  const studentRows = activeStudents.map(s => {
    const stTasks = dateFilteredTasks.filter(t => t.childId === s.studentId);
    const stDone = stTasks.filter(t => t.status === 'completed');
    const stRev = stTasks.filter(t => t.status === 'submitted').length;
    const stPend = stTasks.filter(t => t.status !== 'completed' && t.status !== 'submitted').length;
    const pct = stTasks.length > 0 ? Math.round((stDone.length / stTasks.length) * 100) : 0;
    const pts = stDone.reduce((sum, t) => sum + Number(t.points || 0), 0);
    const meta = getEnrollmentDisplayMeta(s);
    return { ...s, meta, assigned: stTasks.length, done: stDone.length, review: stRev, pending: stPend, pct, pts };
  });

  // Assignment-wise rows
  const taskGroups = getGroupedClassroomAssignments(filteredTasks);

  const controlStyle = 'height:36px;min-height:36px;box-sizing:border-box;padding:6px 12px;line-height:1.35;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);vertical-align:middle;';
  const hasActiveFilter = Boolean(teacherReportStudentFilter || teacherReportSubjectFilter || teacherReportStatusFilter !== 'all' || teacherReportSearch.trim());

  return `
    <div style="display:flex;flex-direction:column;gap:16px;">
      <!-- Summary KPI Strip -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;">
        <div style="padding:14px 16px;border-radius:12px;border:1px solid var(--border-color);background:var(--bg-surface-alt);">
          <div style="font-size:10.5px;color:var(--text-muted);font-weight:800;letter-spacing:0.4px;">MATCHING TASKS</div>
          <div style="font-size:20px;font-weight:900;color:var(--text-main);margin-top:4px;">${filteredTasks.length}</div>
        </div>
        <div style="padding:14px 16px;border-radius:12px;border:1px solid #a7f3d0;background:#ecfdf5;">
          <div style="font-size:10.5px;color:#059669;font-weight:800;letter-spacing:0.4px;">COMPLETED</div>
          <div style="font-size:20px;font-weight:900;color:#059669;margin-top:4px;">${doneTasks.length} <span style="font-size:13px;font-weight:700;">(${periodPct}%)</span></div>
        </div>
        <div style="padding:14px 16px;border-radius:12px;border:1px solid #fde68a;background:#fffbeb;">
          <div style="font-size:10.5px;color:#b45309;font-weight:800;letter-spacing:0.4px;">PENDING / REVIEW</div>
          <div style="font-size:20px;font-weight:900;color:#b45309;margin-top:4px;">${pendingTasks.length + reviewTasks.length}</div>
        </div>
        <div style="padding:14px 16px;border-radius:12px;border:1px solid #c7d2fe;background:#eef2ff;">
          <div style="font-size:10.5px;color:#4f46e5;font-weight:800;letter-spacing:0.4px;">POINTS EARNED</div>
          <div style="font-size:20px;font-weight:900;color:#4f46e5;margin-top:4px;">⭐ ${totalEarnedPts}</div>
        </div>
      </div>

      <!-- Date Preset + Export Toolbar -->
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;background:var(--bg-surface-alt);padding:10px 14px;border-radius:12px;border:1px solid var(--border-color);">
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
          <div style="display:inline-flex;flex-wrap:wrap;background:var(--bg-surface);padding:3px;border-radius:9px;border:1px solid var(--border-color);gap:3px;">
            ${[
              { id: 'this_week', label: 'This Week' },
              { id: 'this_month', label: 'This Month' },
              { id: 'all_time', label: 'All Time' },
              { id: 'custom', label: 'Custom' }
            ].map(p => `
              <button type="button" onclick="teacherReportDatePreset='${p.id}';renderApp();" class="btn ${teacherReportDatePreset === p.id ? 'btn-primary' : 'btn-secondary'}" style="height:30px;padding:0 11px;font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;">
                ${p.label}
              </button>
            `).join('')}
          </div>
          ${teacherReportDatePreset === 'custom' ? `
            <input type="date" value="${escapeHtml(teacherReportStartDate)}" onchange="teacherReportStartDate=this.value;renderApp();" style="${controlStyle}width:auto;">
            <span style="font-size:11.5px;font-weight:700;color:var(--text-muted);">to</span>
            <input type="date" value="${escapeHtml(teacherReportEndDate)}" onchange="teacherReportEndDate=this.value;renderApp();" style="${controlStyle}width:auto;">
          ` : ''}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
          <button type="button" onclick="exportActiveClassroomReportCsv()" class="btn btn-secondary" style="height:34px;padding:0 12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:5px;">⬇️ Export CSV</button>
          <button type="button" onclick="window.print()" class="btn btn-secondary" style="height:34px;padding:0 12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:5px;">🖨️ Print / PDF</button>
          <button type="button" onclick="copyClassroomWhatsAppSummary()" class="btn btn-secondary" style="height:34px;padding:0 12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:5px;">💬 WhatsApp</button>
        </div>
      </div>

      <!-- 4 Tabular Report Sub-Tabs -->
      <div style="display:flex;flex-wrap:wrap;gap:6px;background:var(--bg-surface-alt);padding:5px;border-radius:12px;border:1px solid var(--border-color);">
        <button type="button" onclick="teacherReportSubTab='tasks_log';renderApp();" class="btn ${teacherReportSubTab === 'tasks_log' ? 'btn-primary' : 'btn-secondary'}" style="height:34px;padding:0 13px;font-size:12px;font-weight:700;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;">📋 Detailed Tasks Log (${filteredTasks.length})</button>
        <button type="button" onclick="teacherReportSubTab='students';renderApp();" class="btn ${teacherReportSubTab === 'students' ? 'btn-primary' : 'btn-secondary'}" style="height:34px;padding:0 13px;font-size:12px;font-weight:700;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;">🎓 Student-wise (${studentRows.length})</button>
        <button type="button" onclick="teacherReportSubTab='assignments';renderApp();" class="btn ${teacherReportSubTab === 'assignments' ? 'btn-primary' : 'btn-secondary'}" style="height:34px;padding:0 13px;font-size:12px;font-weight:700;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;">📝 Assignment Summary (${taskGroups.length})</button>
        <button type="button" onclick="teacherReportSubTab='parent_cards';renderApp();" class="btn ${teacherReportSubTab === 'parent_cards' ? 'btn-primary' : 'btn-secondary'}" style="height:34px;padding:0 13px;font-size:12px;font-weight:700;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;">👨‍👩‍👧 Parent Cards (${reports.length})</button>
      </div>

      ${(teacherReportSubTab === 'tasks_log' || teacherReportSubTab === 'assignments') ? `
        <!-- Quick Filters for Task Reports -->
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--bg-surface-alt);padding:10px 12px;border-radius:12px;border:1px solid var(--border-color);">
          ${teacherReportSubTab === 'tasks_log' ? `
            <select onchange="teacherReportStudentFilter=this.value;renderApp();" style="${controlStyle}min-width:140px;">
              <option value="">All Students</option>
              ${activeStudents.map(s => `<option value="${escapeHtml(s.studentId)}" ${teacherReportStudentFilter === s.studentId ? 'selected' : ''}>${escapeHtml(s.studentName)}</option>`).join('')}
            </select>
          ` : ''}
          <select onchange="teacherReportSubjectFilter=this.value;renderApp();" style="${controlStyle}min-width:135px;">
            <option value="">All Subjects</option>
            ${uniqueSubjects.map(sub => `<option value="${escapeHtml(sub)}" ${teacherReportSubjectFilter === sub ? 'selected' : ''}>${escapeHtml(sub)}</option>`).join('')}
          </select>
          <select onchange="teacherReportStatusFilter=this.value;renderApp();" style="${controlStyle}min-width:135px;">
            <option value="all" ${teacherReportStatusFilter === 'all' ? 'selected' : ''}>All Statuses</option>
            <option value="pending" ${teacherReportStatusFilter === 'pending' ? 'selected' : ''}>⏳ Pending</option>
            <option value="submitted" ${teacherReportStatusFilter === 'submitted' ? 'selected' : ''}>🔔 Submitted</option>
            <option value="completed" ${teacherReportStatusFilter === 'completed' ? 'selected' : ''}>✅ Completed</option>
          </select>
          <input id="teacher-report-search-input" type="text" value="${escapeHtml(teacherReportSearch)}" oninput="handleTeacherReportSearchInput(this)" placeholder="🔍 Search title or description..." style="${controlStyle}flex:1;min-width:180px;">
          ${teacherReportSubTab === 'tasks_log' ? `
            <select onchange="teacherReportRowLimit=Number(this.value);renderApp();" style="${controlStyle}min-width:135px;">
              <option value="25" ${teacherReportRowLimit === 25 ? 'selected' : ''}>Show 25 rows</option>
              <option value="50" ${teacherReportRowLimit === 50 ? 'selected' : ''}>Show 50 rows</option>
              <option value="0" ${teacherReportRowLimit === 0 ? 'selected' : ''}>Show All (${filteredTasks.length})</option>
            </select>
          ` : ''}
          ${hasActiveFilter ? `
            <button type="button" onclick="teacherReportStudentFilter='';teacherReportSubjectFilter='';teacherReportStatusFilter='all';teacherReportSearch='';renderApp();" class="btn btn-secondary" style="height:36px;padding:0 12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;">✕ Clear</button>
          ` : ''}
        </div>
      ` : ''}

      ${teacherReportSubTab === 'tasks_log' ? `
        <div class="report-table-wrapper">
          <table class="report-table">
            <thead>
              <tr>
                <th>Due Date</th>
                <th>Student</th>
                <th>Subject</th>
                <th>Task Title &amp; Description</th>
                <th>Category</th>
                <th>Points</th>
                <th>Status &amp; Remarks</th>
              </tr>
            </thead>
            <tbody>
              ${visibleTasks.length === 0 ? `
                <tr><td colspan="7" style="text-align:center;padding:20px;color:var(--text-muted);">No tasks found for the selected filters.</td></tr>
              ` : visibleTasks.map(t => {
                const st = store.getUserById(t.childId);
                const statusHtml = t.status === 'completed'
                  ? '<span style="color:#059669;font-weight:700;">✅ Completed</span>'
                  : (t.status === 'submitted'
                      ? '<span style="color:#6d28d9;font-weight:700;">🔔 Submitted</span>'
                      : '<span style="color:#b45309;font-weight:700;">⏳ Pending</span>');
                return `
                  <tr>
                    <td style="white-space:nowrap;">${escapeHtml(t.date || '')}</td>
                    <td><strong>${escapeHtml(st ? st.name : 'Student')}</strong></td>
                    <td style="white-space:nowrap;">${t.subjectIcon || '📚'} ${escapeHtml(t.subjectName || '')}</td>
                    <td style="min-width:200px;">
                      <div style="font-weight:700;color:var(--text-main);">${escapeHtml(t.title)}</div>
                      ${t.description ? `<div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${escapeHtml(t.description)}</div>` : ''}
                    </td>
                    <td>${escapeHtml(t.taskTypeName || t.category || 'Task')}</td>
                    <td><strong>⭐ ${t.points || 10}</strong></td>
                    <td>
                      <div>${statusHtml}</div>
                      ${t.teacherRemarks ? `<div style="font-size:11px;color:var(--text-muted);margin-top:2px;">"${escapeHtml(t.teacherRemarks)}"</div>` : ''}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        ${teacherReportRowLimit > 0 && filteredTasks.length > teacherReportRowLimit ? `
          <div style="text-align:center;font-size:12px;color:var(--text-muted);">
            Showing ${visibleTasks.length} of ${filteredTasks.length} tasks.
            <button type="button" onclick="teacherReportRowLimit=0;renderApp();" style="background:none;border:none;color:var(--primary);font-weight:700;cursor:pointer;text-decoration:underline;">Show All</button>
          </div>
        ` : ''}
      ` : teacherReportSubTab === 'students' ? `
        <div class="report-table-wrapper">
          <table class="report-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Class &amp; Syllabus</th>
                <th>Family / Parent</th>
                <th>Assigned</th>
                <th>Completed</th>
                <th>Review</th>
                <th>Pending</th>
                <th>Completion %</th>
                <th>Points</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${studentRows.length === 0 ? `
                <tr><td colspan="10" style="text-align:center;padding:20px;color:var(--text-muted);">No enrolled students yet.</td></tr>
              ` : studentRows.map(s => {
                const badgeColor = s.pct >= 80 ? '#059669' : (s.pct >= 50 ? '#b45309' : '#dc2626');
                return `
                  <tr>
                    <td><strong>${s.meta.avatar} ${escapeHtml(s.studentName)}</strong></td>
                    <td>${escapeHtml(s.meta.gradeLabel || '-')}${s.meta.syllabusShort ? ` • ${escapeHtml(s.meta.syllabusShort)}` : ''}</td>
                    <td>${s.meta.familyName ? `${escapeHtml(s.meta.familyName)} • ` : ''}${escapeHtml(s.meta.parentName)}</td>
                    <td>${s.assigned}</td>
                    <td style="color:#059669;font-weight:700;">${s.done}</td>
                    <td style="color:#6d28d9;font-weight:700;">${s.review}</td>
                    <td style="color:#b45309;font-weight:700;">${s.pending}</td>
                    <td><strong style="color:${badgeColor};">${s.pct}%</strong></td>
                    <td><strong>⭐ ${s.pts}</strong></td>
                    <td><button type="button" onclick="openSendProgressReportModal('${escapeHtml(s.studentId)}')" class="btn btn-primary" style="font-size:11px;padding:4px 8px;white-space:nowrap;">📄 Send Card</button></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : teacherReportSubTab === 'assignments' ? `
        <div class="report-table-wrapper">
          <table class="report-table">
            <thead>
              <tr>
                <th>Due Date</th>
                <th>Subject</th>
                <th>Task Title &amp; Description</th>
                <th>Scope</th>
                <th>Done / Total</th>
                <th>Completion %</th>
                <th>Not Completed By</th>
              </tr>
            </thead>
            <tbody>
              ${taskGroups.length === 0 ? `
                <tr><td colspan="7" style="text-align:center;padding:20px;color:var(--text-muted);">No assignments found for this filter.</td></tr>
              ` : taskGroups.map(g => {
                const t = g.sample;
                const pct = g.total > 0 ? Math.round((g.completed / g.total) * 100) : 0;
                const pendingNames = g.tasks
                  .filter(item => item.status !== 'completed')
                  .map(item => {
                    const st = store.getUserById(item.childId);
                    return st ? st.name : 'Student';
                  });
                const scopeText = g.total === 1 ? 'Individual' : (t.targetScope === 'all' ? `Whole Class (${g.total})` : `${g.total} Students`);
                return `
                  <tr>
                    <td style="white-space:nowrap;">${escapeHtml(t.date || '')}</td>
                    <td style="white-space:nowrap;">${t.subjectIcon || '📚'} ${escapeHtml(t.subjectName || '')}</td>
                    <td style="min-width:190px;">
                      <div style="font-weight:700;">${escapeHtml(t.title)}</div>
                      ${t.description ? `<div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${escapeHtml(t.description)}</div>` : ''}
                    </td>
                    <td>${escapeHtml(scopeText)}</td>
                    <td><strong>${g.completed} / ${g.total}</strong></td>
                    <td><strong style="color:${pct >= 80 ? '#059669' : '#b45309'};">${pct}%</strong></td>
                    <td style="min-width:160px;font-size:12px;">
                      ${pendingNames.length > 0 ? `<span style="color:#b45309;">${escapeHtml(pendingNames.join(', '))}</span>` : '<span style="color:#059669;font-weight:700;">🎉 All Done</span>'}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : `
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div>
            <button onclick="openSendProgressReportModal()" class="btn btn-primary" style="font-size:12px;">📄 Publish New Progress Card to Parent</button>
          </div>
          <div class="report-table-wrapper">
            <table class="report-table">
              <thead>
                <tr>
                  <th>Sent Date</th>
                  <th>Student</th>
                  <th>Period</th>
                  <th>Score</th>
                  <th>Teacher Remarks</th>
                  <th>Parent Sign-Off</th>
                </tr>
              </thead>
              <tbody>
                ${reports.length === 0 ? `
                  <tr><td colspan="6" style="text-align:center;padding:20px;color:var(--text-muted);">No progress cards published yet.</td></tr>
                ` : reports.map(r => {
                  const st = r.stats || {};
                  return `
                    <tr>
                      <td style="white-space:nowrap;">${r.createdAt ? r.createdAt.slice(0, 10) : ''}</td>
                      <td><strong>${escapeHtml(r.studentName)}</strong></td>
                      <td>${escapeHtml(r.periodLabel)}</td>
                      <td>${st.completedTasks !== undefined ? `${st.completedTasks}/${st.totalTasks} (${st.completionPct}%)` : '-'}</td>
                      <td style="min-width:200px;">"${escapeHtml(r.remarks)}"</td>
                      <td>
                        <span style="font-weight:700;color:${r.acknowledgedByParent ? '#059669' : '#b45309'};">
                          ${r.acknowledgedByParent ? '✍️ Signed' : '⏳ Awaiting'}
                        </span>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    </div>
  `;
}

function highlightTeacherDonutSlice(label, count, pct, color) {
  const valEl = document.getElementById('teacher-donut-center-val');
  const lblEl = document.getElementById('teacher-donut-center-lbl');
  if (valEl) {
    valEl.textContent = `${count} (${pct}%)`;
    valEl.style.color = color;
  }
  if (lblEl) lblEl.textContent = label;
}

function resetTeacherDonutCenter(defaultPct) {
  const valEl = document.getElementById('teacher-donut-center-val');
  const lblEl = document.getElementById('teacher-donut-center-lbl');
  if (valEl) {
    valEl.textContent = `${defaultPct}%`;
    valEl.style.color = 'var(--text-main)';
  }
  if (lblEl) lblEl.textContent = 'Weekly Done';
}

function openTeacherTasksWithFilter(weekScope, statusFilter = 'all') {
  teacherTaskWeekScope = weekScope || 'active_week';
  teacherTaskStatusFilter = statusFilter || 'all';
  teacherTaskViewMode = 'student';
  teacherTaskStudentFilter = '';
  switchTeacherHubTab('tasks');
}

function openTeacherStudentTasks(studentId) {
  teacherTaskViewMode = 'student';
  teacherTaskWeekScope = 'active_week';
  teacherTaskStatusFilter = 'all';
  teacherTaskStudentFilter = studentId || '';
  switchTeacherHubTab('tasks');
}

function toggleTeacherActivityDay(dateStr) {
  teacherActivitySelectedDay = (teacherActivitySelectedDay === dateStr) ? '' : dateStr;
  renderApp();
}

function renderTeacherInteractiveWidgets(activeCls, activeStudents, clsTasks, weeklyTaskData) {
  if (!activeCls) return '';

  // 1. Weekly Task Status Donut Data
  const weekAll = weeklyTaskData.dashboardAllTasks;
  const doneCount = weeklyTaskData.completedThisWeekTasks.length;
  const revCount = weeklyTaskData.submittedTasks.length;
  const dueTodayCount = weeklyTaskData.activeTasks.filter(t => t.date === TODAY_STR && t.status !== 'submitted').length;
  const overdueCount = weeklyTaskData.activeTasks.filter(t => t.date && t.date < TODAY_STR && t.status !== 'submitted').length;
  const upcomingCount = weeklyTaskData.activeTasks.filter(t => (!t.date || t.date > TODAY_STR) && t.status !== 'submitted').length;
  const totalWeek = weekAll.length;
  const overallPct = totalWeek > 0 ? Math.round((doneCount / totalWeek) * 100) : 0;

  const slices = [
    { id: 'completed', label: 'Completed', count: doneCount, color: '#10b981', weekScope: 'completed_week', statusFilter: 'completed' },
    { id: 'review', label: 'Awaiting Review', count: revCount, color: '#8b5cf6', weekScope: 'active_week', statusFilter: 'submitted' },
    { id: 'due_today', label: 'Due Today', count: dueTodayCount, color: '#f59e0b', weekScope: 'due_today', statusFilter: 'all' },
    { id: 'overdue', label: 'Overdue', count: overdueCount, color: '#ef4444', weekScope: 'overdue', statusFilter: 'all' },
    { id: 'upcoming', label: 'Upcoming', count: upcomingCount, color: '#3b82f6', weekScope: 'active_week', statusFilter: 'pending' }
  ];

  const radius = 50;
  const circ = 2 * Math.PI * radius;
  let accLen = 0;
  const svgSlices = totalWeek > 0
    ? slices.filter(s => s.count > 0).map(s => {
        const len = (s.count / totalWeek) * circ;
        const offset = -accLen;
        accLen += len;
        const pct = Math.round((s.count / totalWeek) * 100);
        return `<circle cx="68" cy="68" r="${radius}" fill="transparent" stroke="${s.color}" stroke-width="18"
          stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"
          style="cursor:pointer;transition:stroke-width 0.15s ease;"
          onmouseenter="this.setAttribute('stroke-width','21'); highlightTeacherDonutSlice('${escapeHtml(s.label)}', ${s.count}, ${pct}, '${s.color}');"
          onmouseleave="this.setAttribute('stroke-width','18'); resetTeacherDonutCenter(${overallPct});"
          onclick="openTeacherTasksWithFilter('${s.weekScope}', '${s.statusFilter}')" />`;
      }).join('')
    : `<circle cx="68" cy="68" r="${radius}" fill="transparent" stroke="#e2e8f0" stroke-width="18" />`;

  // 2. 7-Day Activity Trend Data
  const daySlots = [];
  const baseDate = new Date((teacherActivityChartMode === 'this_week' ? weeklyTaskData.currentWeek.mondayStr : TODAY_STR) + 'T00:00:00');
  if (teacherActivityChartMode === 'last_7_days') baseDate.setDate(baseDate.getDate() - 6);
  const shortDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let i = 0; i < 7; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const dayTasks = clsTasks.filter(t => t.date === dateStr || (t.approvedAt && t.approvedAt.slice(0, 10) === dateStr));
    const completed = dayTasks.filter(t => t.status === 'completed').length;
    const submitted = dayTasks.filter(t => t.status === 'submitted').length;
    const pending = dayTasks.filter(t => t.status !== 'completed' && t.status !== 'submitted').length;
    daySlots.push({
      dateStr,
      dayLabel: shortDays[d.getDay()],
      shortNum: dd,
      completed,
      submitted,
      pending,
      total: completed + submitted + pending,
      isToday: dateStr === TODAY_STR
    });
  }
  const maxDayTotal = Math.max(1, ...daySlots.map(d => d.total));
  const selectedDayObj = teacherActivitySelectedDay ? daySlots.find(d => d.dateStr === teacherActivitySelectedDay) : null;

  // 3. Student Progress Rings Data
  const ringCirc = 2 * Math.PI * 15;
  const studentRings = activeStudents.map(s => {
    const stWeek = weekAll.filter(t => t.childId === s.studentId);
    const stDone = stWeek.filter(t => t.status === 'completed').length;
    const stOverdue = stWeek.filter(t => t.status !== 'completed' && t.date && t.date < TODAY_STR).length;
    const stDueToday = stWeek.filter(t => t.status !== 'completed' && t.date === TODAY_STR).length;
    const stPct = stWeek.length > 0 ? Math.round((stDone / stWeek.length) * 100) : 0;
    const stColor = stOverdue > 0 ? '#ef4444' : (stDueToday > 0 ? '#f59e0b' : '#10b981');
    const stBadge = stOverdue > 0
      ? `🔴 ${stOverdue} Overdue`
      : (stDueToday > 0 ? `🟡 ${stDueToday} Due Today` : (stWeek.length > 0 && stDone === stWeek.length ? '✅ All Done' : '🟢 On Track'));
    return { ...s, stDone, stTotal: stWeek.length, stPct, stColor, stBadge };
  }).sort((a, b) => a.stPct - b.stPct);

  return `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;margin-bottom:14px;">
      <!-- Widget 1: Interactive Task Status Donut Chart -->
      <div style="border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-size:13.5px;font-weight:800;color:var(--text-main);">🍩 Weekly Task Status</div>
            <div style="font-size:11px;color:var(--text-muted);">Hover to inspect • Click slice to filter</div>
          </div>
          <span style="font-size:11px;font-weight:800;background:#eef2ff;color:#4f46e5;padding:3px 8px;border-radius:99px;">${totalWeek} Total</span>
        </div>
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;justify-content:center;">
          <div style="position:relative;width:136px;height:136px;flex-shrink:0;">
            <svg viewBox="0 0 136 136" style="width:136px;height:136px;transform:rotate(-90deg);">
              ${svgSlices}
            </svg>
            <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;text-align:center;padding:8px;">
              <div id="teacher-donut-center-val" style="font-size:18px;font-weight:900;color:var(--text-main);line-height:1.1;">${overallPct}%</div>
              <div id="teacher-donut-center-lbl" style="font-size:10px;font-weight:700;color:var(--text-muted);margin-top:2px;">Weekly Done</div>
            </div>
          </div>
          <div style="flex:1;min-width:135px;display:flex;flex-direction:column;gap:5px;">
            ${slices.map(s => {
              const pct = totalWeek > 0 ? Math.round((s.count / totalWeek) * 100) : 0;
              return `
                <button type="button" onclick="openTeacherTasksWithFilter('${s.weekScope}', '${s.statusFilter}')"
                  onmouseenter="highlightTeacherDonutSlice('${escapeHtml(s.label)}', ${s.count}, ${pct}, '${s.color}')"
                  onmouseleave="resetTeacherDonutCenter(${overallPct})"
                  style="display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:34px;padding:6px 10px;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-surface);cursor:pointer;font-family:inherit;font-size:11.5px;">
                  <span style="display:inline-flex;align-items:center;gap:6px;font-weight:700;color:var(--text-main);">
                    <span style="width:9px;height:9px;border-radius:50%;background:${s.color};display:inline-block;"></span>
                    ${s.label}
                  </span>
                  <strong style="color:${s.color};">${s.count}</strong>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Widget 3: Interactive 7-Day Activity Bar Chart -->
      <div style="border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div>
            <div style="font-size:13.5px;font-weight:800;color:var(--text-main);">📈 7-Day Activity Trend</div>
            <div style="font-size:11px;color:var(--text-muted);">Click a day bar for breakdown</div>
          </div>
          <div style="display:inline-flex;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:8px;padding:2px;gap:2px;">
            <button type="button" onclick="teacherActivityChartMode='this_week';teacherActivitySelectedDay='';renderApp();" style="border:none;border-radius:6px;min-height:30px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;font-family:inherit;background:${teacherActivityChartMode === 'this_week' ? '#4f46e5' : 'transparent'};color:${teacherActivityChartMode === 'this_week' ? '#fff' : 'var(--text-muted)'};">This Week</button>
            <button type="button" onclick="teacherActivityChartMode='last_7_days';teacherActivitySelectedDay='';renderApp();" style="border:none;border-radius:6px;min-height:30px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;font-family:inherit;background:${teacherActivityChartMode === 'last_7_days' ? '#4f46e5' : 'transparent'};color:${teacherActivityChartMode === 'last_7_days' ? '#fff' : 'var(--text-muted)'};">Last 7d</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;align-items:end;height:122px;padding:8px 6px 4px;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:10px;">
          ${daySlots.map(d => {
            const doneH = d.total > 0 ? Math.round((d.completed / maxDayTotal) * 76) : 0;
            const revH = d.total > 0 ? Math.round((d.submitted / maxDayTotal) * 76) : 0;
            const pendH = d.total > 0 ? Math.round((d.pending / maxDayTotal) * 76) : 0;
            const isSel = teacherActivitySelectedDay === d.dateStr;
            return `
              <button type="button" onclick="toggleTeacherActivityDay('${d.dateStr}')" title="${d.dayLabel} (${d.dateStr}): ${d.completed} done, ${d.submitted} review, ${d.pending} pending"
                style="border:${isSel ? '1.5px solid #4f46e5' : '1px solid transparent'};background:${isSel ? '#eef2ff' : 'transparent'};border-radius:8px;padding:4px 2px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-family:inherit;">
                <div style="font-size:10px;font-weight:800;color:var(--text-muted);margin-bottom:3px;">${d.total > 0 ? d.total : ''}</div>
                <div style="width:18px;display:flex;flex-direction:column-reverse;border-radius:5px;overflow:hidden;background:#f1f5f9;min-height:4px;">
                  ${doneH > 0 ? `<div style="height:${doneH}px;background:#10b981;"></div>` : ''}
                  ${revH > 0 ? `<div style="height:${revH}px;background:#8b5cf6;"></div>` : ''}
                  ${pendH > 0 ? `<div style="height:${pendH}px;background:#f59e0b;"></div>` : ''}
                </div>
                <div style="font-size:10px;font-weight:${d.isToday ? '900' : '700'};color:${d.isToday ? '#4f46e5' : 'var(--text-muted)'};margin-top:4px;">${d.dayLabel}</div>
              </button>
            `;
          }).join('')}
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;font-size:11px;">
          ${selectedDayObj ? `
            <span style="font-weight:700;color:var(--text-main);">📅 ${selectedDayObj.dayLabel} (${selectedDayObj.dateStr}): ✅ ${selectedDayObj.completed} • 🔔 ${selectedDayObj.submitted} • ⏳ ${selectedDayObj.pending}</span>
          ` : `
            <span style="color:var(--text-muted);font-weight:600;">🟢 Done &nbsp; 🟣 Review &nbsp; 🟡 Pending</span>
          `}
        </div>
      </div>

      <!-- Widget 4: Interactive Student Progress Rings -->
      <div style="border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-size:13.5px;font-weight:800;color:var(--text-main);">🎯 Student Progress Rings</div>
            <div style="font-size:11px;color:var(--text-muted);">Click student to view tasks • ➕ to assign</div>
          </div>
          <span style="font-size:11px;font-weight:800;background:#ecfdf5;color:#059669;padding:3px 8px;border-radius:99px;">${activeStudents.length} Students</span>
        </div>

        <div style="display:flex;flex-direction:column;gap:6px;max-height:178px;overflow-y:auto;padding-right:2px;">
          ${studentRings.length === 0 ? `<div style="font-size:12px;color:var(--text-muted);padding:12px 0;">No active students enrolled yet.</div>` : studentRings.map(sr => {
            const offset = ringCirc - (sr.stPct / 100) * ringCirc;
            return `
              <div onclick="openTeacherStudentTasks('${escapeHtml(sr.studentId)}')" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 9px;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:10px;cursor:pointer;">
                <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1;">
                  <div style="position:relative;width:36px;height:36px;flex-shrink:0;">
                    <svg viewBox="0 0 36 36" style="width:36px;height:36px;transform:rotate(-90deg);">
                      <circle cx="18" cy="18" r="15" fill="transparent" stroke="#e2e8f0" stroke-width="4" />
                      <circle cx="18" cy="18" r="15" fill="transparent" stroke="${sr.stColor}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${ringCirc.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" />
                    </svg>
                    <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:900;color:var(--text-main);">${sr.stPct}%</div>
                  </div>
                  <div style="min-width:0;">
                    <div style="font-size:12.5px;font-weight:800;color:var(--text-main);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(sr.studentName)}</div>
                    <div style="font-size:10.5px;color:var(--text-muted);font-weight:600;">${sr.stDone}/${sr.stTotal} done • ${sr.stBadge}</div>
                  </div>
                </div>
                <button type="button" onclick="event.stopPropagation(); openAssignClassroomTaskModal('${escapeHtml(sr.studentId)}');" class="btn btn-secondary" style="min-width:34px;height:34px;padding:0;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;" title="Assign Task to ${escapeHtml(sr.studentName)}">➕</button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderTeacherClassroomsDirectory(classrooms, archivedClassrooms = [], activeCls = null) {
  const isArchivedView = teacherClassroomsSubTab === 'archived';
  const displayedList = isArchivedView ? archivedClassrooms : classrooms;

  return `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div class="card" style="padding:12px 16px;border-radius:12px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <div style="width:36px;height:36px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0;">🏫</div>
          <div style="min-width:0;">
            <div style="font-size:15px;font-weight:800;color:var(--text-main);">My Classrooms</div>
            <div style="font-size:12px;color:var(--text-muted);">Manage active classrooms or view &amp; restore archived classrooms.</div>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
          <div style="display:inline-flex;background:var(--bg-surface-alt);padding:3px;border-radius:10px;border:1px solid var(--border-color);gap:3px;">
            <button type="button" onclick="teacherClassroomsSubTab='active';renderApp();" class="btn ${!isArchivedView ? 'btn-primary' : 'btn-secondary'}" style="height:32px;padding:0 11px;font-size:12px;font-weight:700;">
              🟢 Active (${classrooms.length})
            </button>
            <button type="button" onclick="teacherClassroomsSubTab='archived';renderApp();" class="btn ${isArchivedView ? 'btn-primary' : 'btn-secondary'}" style="height:32px;padding:0 11px;font-size:12px;font-weight:700;">
              📦 Archived (${archivedClassrooms.length})
            </button>
          </div>
          <button type="button" onclick="openCreateClassroomModal()" class="btn btn-primary" style="height:36px;padding:0 14px;font-size:12.5px;font-weight:700;display:inline-flex;align-items:center;gap:5px;flex-shrink:0;">➕ New Classroom</button>
        </div>
      </div>

      ${displayedList.length === 0 ? `
        <div class="card" style="padding:32px 20px;border-radius:12px;text-align:center;">
          <div style="font-size:34px;margin-bottom:8px;">${isArchivedView ? '📦' : '🏫'}</div>
          <div style="font-size:15.5px;font-weight:800;margin-bottom:4px;color:var(--text-main);">${isArchivedView ? 'No Archived Classrooms' : 'No Active Classrooms Yet'}</div>
          <div style="font-size:12.5px;color:var(--text-muted);max-width:400px;margin:0 auto 14px;">
            ${isArchivedView ? 'Archived classrooms will appear here so you can review details or restore them anytime.' : 'Create your first classroom to get a shareable Class Code and start adding students.'}
          </div>
          ${!isArchivedView ? `<button type="button" onclick="openCreateClassroomModal()" class="btn btn-primary" style="height:34px;padding:0 16px;font-size:12.5px;font-weight:700;">➕ Create Classroom</button>` : ''}
        </div>
      ` : `
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:12px;align-items:start;">
          ${displayedList.map(cls => {
            const isCurrent = !isArchivedView && activeCls && activeCls.id === cls.id;
            const clsStudents = store.getClassroomEnrollments(cls.id, 'active');
            const clsPending = store.getClassroomEnrollments(cls.id, 'pending');
            const clsTaskCount = getGroupedClassroomAssignments(store.getTasksForClassroom(cls.id)).length;
            const metaLine = [
              cls.institution || 'Classroom',
              cls.syllabus || 'General',
              (cls.grade && cls.grade !== 'general') ? `Class ${cls.grade}` : '',
              cls.subject || ''
            ].filter(Boolean).join(' • ');

            return `
              <div class="card" style="padding:12px 14px;border-radius:12px;display:flex;flex-direction:column;gap:10px;border:${isCurrent ? '1.5px solid #10b981' : (isArchivedView ? '1px solid #cbd5e1' : '1px solid var(--border-color)')};background:${isCurrent ? '#f0fdf4' : (isArchivedView ? 'var(--bg-surface-alt)' : 'var(--bg-surface)')};">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                  <div style="min-width:0;flex:1;">
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <h3 ${!isArchivedView ? `onclick="selectTeacherClassroom('${escapeHtml(cls.id)}'); switchTeacherHubTab('overview');" title="Open Classroom"` : ''} style="margin:0;font-size:15px;font-weight:800;color:var(--text-main);${!isArchivedView ? 'cursor:pointer;' : ''}line-height:1.25;">${escapeHtml(cls.name)}</h3>
                      ${isCurrent ? `<span style="font-size:9.5px;font-weight:800;background:#10b981;color:#fff;padding:2px 7px;border-radius:99px;letter-spacing:0.3px;">ACTIVE</span>` : ''}
                      ${isArchivedView ? `<span style="font-size:9.5px;font-weight:800;background:#64748b;color:#fff;padding:2px 7px;border-radius:99px;letter-spacing:0.3px;">📦 ARCHIVED</span>` : ''}
                    </div>
                    <div style="font-size:11.5px;color:var(--text-muted);margin-top:3px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(metaLine)}</div>
                    ${isArchivedView && cls.archivedAt ? `<div style="font-size:11px;color:var(--text-muted);margin-top:2px;">📅 Archived: ${new Date(cls.archivedAt).toLocaleDateString()}</div>` : ''}
                  </div>
                  <span style="font-size:11px;font-weight:800;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:3px 8px;border-radius:7px;letter-spacing:0.5px;flex-shrink:0;">${escapeHtml(cls.code)}</span>
                </div>

                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:8px;border-top:1px solid ${isCurrent ? '#bbf7d0' : 'var(--border-color)'};flex-wrap:wrap;">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span style="font-size:11px;font-weight:700;background:${isCurrent ? '#fff' : 'var(--bg-surface-alt)'};border:1px solid ${isCurrent ? '#bbf7d0' : 'var(--border-color)'};padding:3px 8px;border-radius:99px;">🎓 ${clsStudents.length}</span>
                    <span style="font-size:11px;font-weight:700;background:${isCurrent ? '#fff' : 'var(--bg-surface-alt)'};border:1px solid ${isCurrent ? '#bbf7d0' : 'var(--border-color)'};padding:3px 8px;border-radius:99px;">📝 ${clsTaskCount}</span>
                    ${!isArchivedView && clsPending.length > 0 ? `<span style="font-size:11px;font-weight:700;background:#fef3c7;color:#92400e;border:1px solid #fde68a;padding:3px 8px;border-radius:99px;">⏳ ${clsPending.length} Pending</span>` : ''}
                  </div>
                  <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
                    ${isArchivedView ? `
                      <button type="button" onclick="handleRestoreClassroom('${escapeHtml(cls.id)}')" class="btn btn-primary" style="height:34px;padding:0 12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:4px;">♻️ Restore</button>
                      <button type="button" onclick="handleDeleteClassroom('${escapeHtml(cls.id)}')" class="btn btn-secondary" style="width:34px;height:34px;padding:0;font-size:13px;color:#dc2626;display:inline-flex;align-items:center;justify-content:center;" title="Delete Classroom">🗑️</button>
                    ` : `
                      <button type="button" onclick="openCreateClassroomModal('${escapeHtml(cls.id)}')" class="btn btn-secondary" style="height:34px;padding:0 11px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:4px;" title="Edit Classroom">✏️ Edit</button>
                      <button type="button" onclick="copyClassroomJoinLink('${escapeHtml(cls.code)}', this)" class="btn btn-secondary" style="height:34px;padding:0 11px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:4px;" title="Copy Invite Link">📋 Link</button>
                      <button type="button" onclick="handleArchiveClassroom('${escapeHtml(cls.id)}')" class="btn btn-secondary" style="width:34px;height:34px;padding:0;font-size:13px;display:inline-flex;align-items:center;justify-content:center;" title="Archive Classroom">📦</button>
                      <button type="button" onclick="handleDeleteClassroom('${escapeHtml(cls.id)}')" class="btn btn-secondary" style="width:34px;height:34px;padding:0;font-size:13px;color:#dc2626;display:inline-flex;align-items:center;justify-content:center;" title="Delete Classroom">🗑️</button>
                    `}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;
}

function renderTeacherHelpTab(currentUser, classrooms, activeCls) {
  const sampleCode = activeCls ? activeCls.code : (classrooms[0] ? classrooms[0].code : 'CLS-101');
  const instName = (activeCls && activeCls.institution) || (currentUser && currentUser.institution) || (currentUser && currentUser.name) || 'Your Institution';

  return `
    <!-- Help Hero Banner -->
    <div class="help-hero-card">
      <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; opacity: 0.9;">Teacher Hub Manual &amp; FAQ</div>
      <h2 style="font-size: 20px; font-weight: 800; margin: 4px 0 6px; color: #ffffff;">❓ Teacher Help &amp; Learning Center</h2>
      <p style="font-size: 13px; margin: 0; opacity: 0.95; line-height: 1.45;">
        Everything you need to know about creating classrooms, approving students, assigning weekly &amp; daily tasks, reviewing homework with stickers, posting notices, and generating classroom reports.
      </p>
    </div>

    <!-- Topic 1: Classroom Setup & Sharing -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">🏫</span>
        <h3 class="help-topic-title">1. Getting Started &amp; Classroom Setup</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Create a Classroom:</strong> Click <strong>"➕ New Classroom"</strong> in the sidebar or inside <strong>"🏫 Classrooms"</strong>. Enter your Classroom Name, mandatory <strong>Institution / School / Centre Name</strong> (currently <code>${escapeHtml(instName)}</code>), Syllabus, Class/Standard, and Subject.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Share Class Code &amp; Invite Link:</strong> Every classroom gets a unique code (e.g., <code>${escapeHtml(sampleCode)}</code>). Use <strong>"📋 Code"</strong> to copy just the code, or <strong>"🔗 Link"</strong> to copy a direct join link for WhatsApp/Parent groups.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">3</span>
          <div>
            <strong>Switch Classrooms Anytime:</strong> Click the green <strong>Classroom Pill</strong> in the sidebar or top bar to open the <strong>Switch Classroom</strong> sheet and jump between your active classrooms.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 2: Join Requests & Enrolled Students -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">🎓</span>
        <h3 class="help-topic-title">2. Student Join Requests &amp; Directory</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Approve or Decline Requests:</strong> When a parent or student requests to join using your Class Code, it appears in <strong>"🚪 Pending Join Requests"</strong> on the Dashboard. Click <strong>"ℹ️ Details"</strong> to inspect their Class, Syllabus, Family, and Parent email before clicking <strong>"✓ Approve"</strong>.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Students Directory:</strong> Open the <strong>"🎓 Students"</strong> tab to search students by name or parent, check their completion progress bar and points, or click <strong>"➕ Task"</strong> / <strong>"📄 Report"</strong> directly for an individual student.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 3: Interactive Dashboard & Widgets -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">📊</span>
        <h3 class="help-topic-title">3. Dashboard &amp; Interactive Widgets</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>🍩 Weekly Task Status Donut Chart:</strong> Hover over any slice or legend item (<em>Completed</em>, <em>Awaiting Review</em>, <em>Due Today</em>, <em>Overdue</em>, <em>Upcoming</em>) to inspect live counts. <strong>Click any slice</strong> to jump straight to the Tasks tab filtered to that status.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>📈 7-Day Activity Trend:</strong> Toggle between <strong>This Week</strong> and <strong>Last 7d</strong>. Click any day bar to inspect that day's completed, submitted, and pending task breakdown.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">3</span>
          <div>
            <strong>🎯 Student Progress Rings:</strong> View circular completion rings per student. Click any student row to view their tasks, or click <strong>"➕"</strong> to quickly assign a new task to that student.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 4: Task Manager, Weekly Cycle & Due Dates -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">📝</span>
        <h3 class="help-topic-title">4. Task Manager, Weekly Cycle &amp; Due Dates</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Assign Tasks:</strong> Click <strong>"➕ Assign Task"</strong> in the top bar to assign homework to the <strong>Whole Class</strong> or <strong>Specific Students</strong> (with optional Google Drive / YouTube worksheet links and Due Date).
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Weekly Cycle &amp; Auto-Carryover:</strong> The Task Manager follows a <strong>Monday–Sunday</strong> study week. Unfinished tasks from previous weeks automatically carry over into <strong>Active Week</strong>, while completed tasks from past weeks are archived cleanly in <strong>Classroom Reports</strong>.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">3</span>
          <div>
            <strong>2-Way View &amp; Filters:</strong> Switch between <strong>📚 By Assignment</strong> and <strong>🎓 By Student</strong>, filter by <em>Active Week / Due Today / Overdue / Done This Week / All History</em>, and click interactive status pills (<em>All / Review / Pending / Done</em>).
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 5: Homework Review & Teacher Approval -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">✅</span>
        <h3 class="help-topic-title">5. Homework Review, Stickers &amp; Approval</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Teacher-Exclusive Approval:</strong> Only the <strong>Teacher</strong> can approve, request revision, edit, or delete Classroom Tasks. Parents can monitor progress in their dashboard as read-only (<em>Awaiting Teacher Approval</em>).
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Stickers &amp; Quick Remarks:</strong> When approving in <strong>Homework Review Queue</strong> or <strong>Tasks</strong>, pick a digital reward sticker, tap a quick remark chip (or write your own note), and award points. Or click <strong>"↩️"</strong> to send it back for revision with feedback.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 6: Notices & Study Materials -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">📢</span>
        <h3 class="help-topic-title">6. Notices &amp; Study Materials</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Post Announcements &amp; Links:</strong> Open <strong>"📢 Notices"</strong> in the sidebar to compose announcements. Any <code>https://</code> link pasted inside your message automatically turns into a clickable link, and you can also attach a dedicated Study Material URL.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Latest Notice Highlight:</strong> Notices are sorted newest-first with a highlighted <strong>🆕 LATEST</strong> badge and date pill so students and parents spot new updates immediately.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 7: Parent Progress Cards & Classroom Reports -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">📈</span>
        <h3 class="help-topic-title">7. Parent Progress Cards &amp; Classroom Reports</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Parent Progress Cards:</strong> In <strong>"📄 Parent Cards"</strong>, publish monthly or periodic evaluations using the searchable student dropdown and quick remark chips. Before a parent signs off, you can <strong>✏️ Edit</strong> or <strong>🗑️ Delete</strong> any card; once signed (<code>✍️ Signed by Parent</code>), it is locked.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Classroom Reports Center:</strong> Open <strong>"📈 Classroom Reports"</strong> for tabular logs across 4 views (<em>Detailed Tasks Log</em>, <em>Student-wise</em>, <em>Assignment Summary</em>, <em>Parent Cards</em>) with date presets, filters, <strong>⬇️ Export CSV</strong>, <strong>🖨️ Print / PDF</strong>, and <strong>💬 WhatsApp Summary</strong>.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 8: Frequently Asked Questions (FAQ) -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">❓</span>
        <h3 class="help-topic-title">8. Frequently Asked Questions (FAQ)</h3>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: Can a Parent approve, edit, or delete a Classroom Task?</div>
        <div class="help-faq-a">A: No. Classroom Tasks are managed exclusively by the Teacher who created them. Parents can track whether a task is Pending, Submitted (<em>Awaiting Teacher Approval</em>), or Completed with your sticker and remarks.</div>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: What happens to unfinished tasks when a new week starts?</div>
        <div class="help-faq-a">A: Any task that is not yet completed automatically carries over into the new week's <strong>Active Week</strong> list so nothing is forgotten. Completed tasks from previous weeks are preserved in <strong>Classroom Reports</strong>.</div>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: How do students see my Institution or Classroom name on their tasks?</div>
        <div class="help-faq-a">A: Every classroom task displays <strong>🏫 Task from &lt;Classroom Name&gt; (&lt;Institution or Teacher Name&gt;)</strong> on both Student and Parent dashboards.</div>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: Can I edit or delete a Parent Progress Card after sending it?</div>
        <div class="help-faq-a">A: Yes, while its status is <code>⏳ Awaiting Parent Sign-off</code>, you can edit or delete it anytime. Once the parent signs off, the card is locked to preserve official records.</div>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: Where can I view or restore an Archived Classroom?</div>
        <div class="help-faq-a">A: Open <strong>Teacher Account → Classrooms</strong> in the sidebar and switch to the <strong>📦 Archived</strong> tab. You can inspect its details and click <strong>♻️ Restore</strong> anytime.</div>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: How do I contact support or report an issue?</div>
        <div class="help-faq-a">A: Open the <strong>"🎧 Contact Support"</strong> tab in the sidebar or email <strong>kidsstudytracker@gmail.com</strong>. Our team will reply directly to your registered email address.</div>
      </div>

      <div style="margin-top: 14px;">
        <button type="button" class="btn btn-outline-primary" style="padding: 6px 14px; font-size: 12px; font-weight: 700;" onclick="switchTeacherHubTab('support')">
          🎧 Open Contact Support Tab
        </button>
      </div>
    </div>
  `;
}

function renderTeacherSupportTab(currentUser, activeCls) {
  const currentFamily = store.getCurrentFamily();
  const teacherEmail = (currentUser && currentUser.email) || (currentFamily && currentFamily.parentEmail) || '';
  const instName = (activeCls && activeCls.institution) || (currentUser && currentUser.institution) || (currentUser && currentUser.name) || 'Teacher Workspace';
  const teacherCode = (currentUser && currentUser.teacherCode) || (currentFamily && currentFamily.code) || 'TCH';
  const teacherTickets = store.getSupportTicketsForTeacher(currentUser ? currentUser.id : null, currentFamily ? currentFamily.id : null);

  return `
    <!-- Support Hero Card -->
    <div class="card" style="background: linear-gradient(135deg, #4338ca 0%, #6d28d9 100%); color: #ffffff; padding: 24px 20px; border-radius: var(--radius-md); margin-bottom: 20px; box-shadow: var(--shadow-md);">
      <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; opacity: 0.9;">Direct Help Desk &amp; Inquiries</div>
      <h2 style="font-size: 22px; font-weight: 800; margin: 4px 0 8px; color: #ffffff;">🎧 Contact Support &amp; Feedback</h2>
      <p style="font-size: 13px; margin: 0; opacity: 0.95; line-height: 1.5; max-width: 650px;">
        Have questions about classrooms, student enrollments, weekly tasks, reports, or spotted an issue? Send us a direct message here and our support team will reply to your registered email.
      </p>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 310px), 1fr)); gap: 20px; align-items: start;">
      <!-- Contact Support Form Card -->
      <div class="card" style="margin-bottom: 0;">
        <div class="section-head" style="margin-bottom: 14px;">
          <h3 class="section-title">✉️ Send a Support Message</h3>
        </div>

        <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 16px; font-size: 12px; color: var(--text-muted); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
          <div>
            <span>Institution: <strong>${escapeHtml(instName)}</strong></span>
            <span style="margin: 0 4px;">•</span>
            <span class="family-code-badge" style="font-size: 11px;">${escapeHtml(teacherCode)}</span>
          </div>
          <div>Teacher: <strong>${escapeHtml(currentUser ? currentUser.name : 'Teacher')}</strong></div>
        </div>

        <form onsubmit="handleTeacherSupportFormSubmit(event)">
          <div class="form-group">
            <label class="form-label">Your Email for Replies <span style="color: #dc2626;">*</span></label>
            <input type="email" name="replyEmail" class="form-input" value="${escapeHtml(teacherEmail)}" placeholder="e.g. teacher@gmail.com" required />
            <small style="color: var(--text-muted); font-size: 11px;">Our support reply will be sent directly to this email address.</small>
          </div>

          <div class="form-group">
            <label class="form-label">Support Category <span style="color: #dc2626;">*</span></label>
            <select name="category" class="form-select" required>
              <option value="Classroom &amp; Student Setup">🏫 Classroom &amp; Student Setup</option>
              <option value="Tasks &amp; Weekly Cycle">📝 Tasks, Due Dates &amp; Reviews</option>
              <option value="Reports &amp; Parent Cards">📈 Reports &amp; Parent Progress Cards</option>
              <option value="Technical Issue">⚙️ App Issue or Bug Report</option>
              <option value="Feature Suggestion">💡 Feature Request &amp; Feedback</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Subject / Topic <span style="color: #dc2626;">*</span></label>
            <input type="text" name="subject" class="form-input" placeholder="e.g. Need help exporting monthly classroom report" required />
          </div>

          <div class="form-group">
            <label class="form-label">Message Details <span style="color: #dc2626;">*</span></label>
            <textarea name="message" class="form-input" rows="5" placeholder="Please describe your question or issue in detail so we can help you promptly..." required></textarea>
          </div>

          <button type="submit" id="teacher-support-submit-btn" class="btn btn-primary" style="width: 100%; padding: 13px; font-size: 15px; font-weight: 700;">
            🚀 Send Support Message ➔
          </button>
        </form>
      </div>

      <!-- Right Column: Official Info & Recent History -->
      <div>
        <div class="card" style="margin-bottom: 20px; border-left: 4px solid var(--primary);">
          <h3 style="font-size: 15px; font-weight: 800; color: var(--text-main); margin-bottom: 10px;">
            ℹ️ Direct Support Channels
          </h3>
          <div style="font-size: 13px; color: var(--text-muted); line-height: 1.6;">
            <div style="margin-bottom: 8px;">
              📧 <strong>Official Email:</strong>
              <a href="mailto:kidsstudytracker@gmail.com" style="color: var(--primary); font-weight: 700; text-decoration: none;">kidsstudytracker@gmail.com</a>
            </div>
            <div style="margin-bottom: 8px;">
              ⏱️ <strong>Response Window:</strong> We typically respond within 24 hours.
            </div>
            <div>
              📖 <strong>Self-Help:</strong> Need quick answers? Check our
              <a href="javascript:void(0)" onclick="switchTeacherHubTab('help')" style="color: var(--primary); font-weight: 700; text-decoration: none;">Help &amp; User Guide</a> tab for step-by-step instructions.
            </div>
          </div>
        </div>

        <div class="card" style="margin-bottom: 0;">
          <h3 style="font-size: 15px; font-weight: 800; color: var(--text-main); margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between;">
            <span>📋 My Recent Requests</span>
            <span class="badge badge-primary" style="font-size: 11px;">${teacherTickets.length}</span>
          </h3>

          ${teacherTickets.length === 0 ? `
            <div style="text-align: center; padding: 24px 10px; color: var(--text-muted); font-size: 13px;">
              <div style="font-size: 28px; margin-bottom: 6px;">📬</div>
              No support requests submitted yet. Use the form to reach out to our team whenever you need help!
            </div>
          ` : `
            <div style="display: flex; flex-direction: column; gap: 10px;">
              ${teacherTickets.map(t => `
                <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px; font-size: 12px;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                    <span style="font-weight: 800; color: var(--text-main);">${escapeHtml(t.ticketNumber || 'TKT')}</span>
                    <span style="font-size: 11px; padding: 2px 8px; border-radius: 99px; font-weight: 700; ${t.status === 'resolved' ? 'background: #dcfce7; color: #15803d;' : 'background: #eff6ff; color: #1d4ed8;'}">
                      ${t.status === 'resolved' ? '✅ Resolved' : '🟢 Sent / Under Review'}
                    </span>
                  </div>
                  <div style="font-weight: 700; color: var(--text-main); font-size: 13px; margin-bottom: 4px;">
                    ${escapeHtml(t.subject)}
                  </div>
                  <div style="color: var(--text-muted); font-size: 11px;">
                    ${escapeHtml(t.category)} • ${t.createdAt ? new Date(t.createdAt).toLocaleDateString() : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

async function handleTeacherSupportFormSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const replyEmail = form.replyEmail.value.trim();
  const category = form.category.value;
  const subject = form.subject.value.trim();
  const message = form.message.value.trim();

  const currentFamily = store.getCurrentFamily();
  const currentUser = store.getCurrentUser();
  const activeCls = activeTeacherClassroomId ? store.getClassroomById(activeTeacherClassroomId) : null;

  if (!replyEmail || !replyEmail.includes('@')) {
    showToast('Please enter a valid email address for replies.', 'warning');
    return;
  }

  const submitBtn = document.getElementById('teacher-support-submit-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '⏳ Sending Message...';
  }

  const instName = (activeCls && activeCls.institution) || (currentUser && currentUser.institution) || (currentUser && currentUser.name) || 'Teacher Workspace';
  const teacherCode = (currentUser && currentUser.teacherCode) || (currentFamily && currentFamily.code) || 'TCH';
  const ticketNumber = 'TKT-' + Math.floor(1000 + Math.random() * 9000);
  const ticket = {
    id: 'tkt_' + Date.now(),
    ticketNumber,
    portal: 'teacher',
    teacherId: currentUser ? currentUser.id : null,
    submittedByUserId: currentUser ? currentUser.id : null,
    familyId: currentFamily ? currentFamily.id : null,
    familyName: instName,
    familyCode: teacherCode,
    parentName: currentUser ? currentUser.name : 'Teacher',
    classroomName: activeCls ? activeCls.name : '',
    replyEmail,
    category,
    subject,
    message,
    status: 'open',
    createdAt: new Date().toISOString()
  };

  store.addSupportTicket(ticket);

  try {
    const emailPayload = {
      _subject: `[KST Teacher Support ${ticketNumber}] ${category}: ${subject}`,
      name: `${currentUser ? currentUser.name : 'Teacher'} (${instName} - ${teacherCode})`,
      email: replyEmail,
      family_code: teacherCode,
      category,
      message: `TICKET: ${ticketNumber}\nPORTAL: Teacher Hub\nINSTITUTION: ${instName} (${teacherCode})\nCLASSROOM: ${activeCls ? activeCls.name : 'N/A'}\nTEACHER: ${currentUser ? currentUser.name : ''}\nREPLY TO: ${replyEmail}\nCATEGORY: ${category}\n\nMESSAGE:\n${message}`,
      _captcha: 'false'
    };

    fetch('https://formsubmit.co/ajax/kidsstudytracker@gmail.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(emailPayload)
    }).catch(err => console.warn('Email gateway notice:', err));
  } catch (err) {
    console.warn('Email dispatch skipped:', err);
  }

  showToast(`🎉 Support ticket ${ticketNumber} submitted! We will reply to ${replyEmail} shortly.`, 'success');
  form.reset();
  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '🚀 Send Support Message ➔';
  }
  renderApp();
}

function renderTeacherView(root) {
  const currentUser = store.getCurrentUser();
  if (!currentUser) return;

  const classrooms = store.getTeacherClassrooms(currentUser.id);
  const archivedClassrooms = (typeof store.getTeacherArchivedClassrooms === 'function')
    ? store.getTeacherArchivedClassrooms(currentUser.id)
    : [];
  if (classrooms.length > 0 && (!activeTeacherClassroomId || !classrooms.some(c => c.id === activeTeacherClassroomId))) {
    activeTeacherClassroomId = classrooms[0].id;
  } else if (classrooms.length === 0) {
    activeTeacherClassroomId = null;
  }

  const activeCls = activeTeacherClassroomId ? store.getClassroomById(activeTeacherClassroomId) : null;
  const activeStudents = activeCls ? store.getClassroomEnrollments(activeCls.id, 'active') : [];
  const pendingJoins = activeCls ? store.getClassroomEnrollments(activeCls.id, 'pending') : [];
  const clsTasks = activeCls ? store.getTasksForClassroom(activeCls.id) : [];
  const weeklyTaskData = getClassroomWeeklyTaskData(clsTasks);
  const reviewQueue = weeklyTaskData.submittedTasks;
  const completedTasks = weeklyTaskData.completedThisWeekTasks;
  const completionPct = weeklyTaskData.dashboardAllTasks.length > 0
    ? Math.round((completedTasks.length / weeklyTaskData.dashboardAllTasks.length) * 100)
    : 0;
  const notices = activeCls ? store.getClassroomNotices(activeCls.id) : [];
  const reports = activeCls ? store.getClassroomReports(activeCls.id) : [];

  const filteredStudents = activeStudents.filter(s => {
    const q = teacherStudentSearch.trim().toLowerCase();
    if (!q) return true;
    return (s.studentName || '').toLowerCase().includes(q) || (s.parentName || '').toLowerCase().includes(q);
  });

  // Leaderboard & Needs Attention stats
  const studentStats = activeStudents.map(s => {
    const stTasks = clsTasks.filter(t => t.childId === s.studentId);
    const stActive = weeklyTaskData.activeTasks.filter(t => t.childId === s.studentId);
    const done = stTasks.filter(t => t.status === 'completed');
    const pending = stActive.filter(t => t.status === 'pending' || t.status === 'overdue');
    const pts = done.reduce((sum, t) => sum + Number(t.points || 0), 0);
    return { ...s, total: stTasks.length, doneCount: done.length, pendingCount: pending.length, pts };
  });
  const topPerformers = [...studentStats].sort((a, b) => b.pts - a.pts).slice(0, 3);
  const needsAttention = [...studentStats].filter(s => s.pendingCount > 0).sort((a, b) => b.pendingCount - a.pendingCount).slice(0, 3);

  const currentFamily = store.getCurrentFamily();
  const groupedAssignmentsCount = getGroupedClassroomAssignments(weeklyTaskData.activeTasks).length;

  root.innerHTML = `
    <div class="dashboard-layout">
      <!-- Mobile Backdrop -->
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="toggleMobileSidebar(false)"></div>

      <!-- Left Sidebar Navigation (matching Parent Dashboard) -->
      <aside class="sidebar" id="sidebar">
        <div class="sidebar-header">
          <span class="sidebar-logo-icon">🧑‍🏫</span>
          <div>
            <div class="sidebar-brand-name">Teacher Hub</div>
            <div class="sidebar-brand-sub">${escapeHtml((currentUser.institution) || (currentFamily && currentFamily.name) || 'Classroom Portal')}</div>
          </div>
        </div>

        ${activeCls ? `
          <div style="padding:10px 12px 4px;">
            <button type="button" onclick="if(typeof toggleMobileSidebar==='function')toggleMobileSidebar(false); openClassroomSwitcherSheet();" title="Switch Classroom" style="width:100%;text-align:left;padding:9px 11px;border-radius:12px;border:1.5px solid #10b981;background:#ecfdf5;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;font-family:inherit;transition:all 0.15s;">
              <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                <span style="font-size:18px;flex-shrink:0;">🏫</span>
                <div style="min-width:0;">
                  <div style="font-size:12.5px;font-weight:800;color:#065f46;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(activeCls.name)}</div>
                  <div style="font-size:10.5px;font-weight:700;color:#047857;">${escapeHtml(activeCls.code)} • ${activeStudents.length} Student${activeStudents.length === 1 ? '' : 's'}</div>
                </div>
              </div>
              <span style="font-size:11px;font-weight:800;color:#059669;flex-shrink:0;">▾</span>
            </button>
          </div>
        ` : ''}

        <nav class="sidebar-nav">
          <div class="sidebar-section-title">This Classroom</div>

          <button class="nav-item ${activeTeacherTab === 'overview' ? 'active' : ''}" onclick="switchTeacherHubTab('overview')">
            <span class="nav-item-icon">📊</span>
            <span>Dashboard &amp; Widgets</span>
          </button>

          <button class="nav-item ${activeTeacherTab === 'students' ? 'active' : ''}" onclick="switchTeacherHubTab('students')">
            <span class="nav-item-icon">🎓</span>
            <span>Students (${activeStudents.length})</span>
          </button>

          <button class="nav-item ${activeTeacherTab === 'tasks' ? 'active' : ''}" onclick="switchTeacherHubTab('tasks')">
            <span class="nav-item-icon">📝</span>
            <span>Tasks (${groupedAssignmentsCount})</span>
          </button>

          <button class="nav-item ${activeTeacherTab === 'notices' ? 'active' : ''}" onclick="switchTeacherHubTab('notices')">
            <span class="nav-item-icon">📢</span>
            <span>Notices (${notices.length})</span>
          </button>

          <button class="nav-item ${activeTeacherTab === 'reports' ? 'active' : ''}" onclick="switchTeacherHubTab('reports')">
            <span class="nav-item-icon">📄</span>
            <span>Parent Cards (${reports.length})</span>
          </button>

          <button class="nav-item ${activeTeacherTab === 'analytics' ? 'active' : ''}" onclick="switchTeacherHubTab('analytics')">
            <span class="nav-item-icon">📈</span>
            <span>Classroom Reports</span>
          </button>

          <div class="sidebar-section-title" style="margin-top: 14px;">Teacher Account</div>

          <button class="nav-item ${activeTeacherTab === 'classrooms' ? 'active' : ''}" onclick="switchTeacherHubTab('classrooms')">
            <span class="nav-item-icon">🏫</span>
            <span>Classrooms (${classrooms.length})</span>
          </button>

          <button class="nav-item" onclick="if(typeof toggleMobileSidebar==='function')toggleMobileSidebar(false); openCreateClassroomModal();">
            <span class="nav-item-icon">➕</span>
            <span>New Classroom</span>
          </button>

          <button class="nav-item ${activeTeacherTab === 'help' ? 'active' : ''}" onclick="switchTeacherHubTab('help')">
            <span class="nav-item-icon">❓</span>
            <span>Help &amp; Guide</span>
          </button>

          <button class="nav-item ${activeTeacherTab === 'support' ? 'active' : ''}" onclick="switchTeacherHubTab('support')">
            <span class="nav-item-icon">🎧</span>
            <span>Contact Support</span>
          </button>

          ${currentUser.role === 'parent' ? `
          <button class="nav-item" onclick="if(typeof toggleMobileSidebar==='function')toggleMobileSidebar(false); exitTeacherMode();">
            <span class="nav-item-icon">🏡</span>
            <span>Back to Parent View</span>
          </button>
          ` : ''}
        </nav>

        <!-- Sidebar Footer -->
        <div class="sidebar-footer">
          <div class="sidebar-user-info">
            <span class="sidebar-avatar">${currentUser.avatar || '🧑‍🏫'}</span>
            <div>
              <div class="sidebar-user-name">${escapeHtml(currentUser.name)}</div>
              <div class="sidebar-user-role">${currentFamily ? escapeHtml(currentFamily.code) : 'Teacher'}</div>
            </div>
          </div>
          <button class="btn-sidebar-signout" onclick="handleSignOut()" title="Sign Out">
            🚪 Exit
          </button>
        </div>
      </aside>

      <!-- Main Wrapper -->
      <div class="main-wrapper">
        <!-- Clean 2-Row Topbar -->
        <header class="topbar" style="padding:10px 16px;">
          <div class="topbar-upper" style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:10px;min-width:160px;flex:1 1 auto;">
              <button class="mobile-menu-btn" onclick="toggleMobileSidebar(true)" title="Open Menu" style="flex-shrink:0;">
                ☰
              </button>
              <h2 class="page-heading" style="margin:0;font-size:16.5px;font-weight:800;line-height:1.25;color:var(--text-main);">${getTeacherPageHeading(activeTeacherTab)}</h2>
            </div>

            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;flex-shrink:0;">
              <span class="topbar-parent-greeting" style="font-size:10.5px;padding:2px 8px;">👋 ${escapeHtml(currentUser.name)}</span>
              ${typeof CURRENT_ENV_CONFIG !== 'undefined' ? `
                <span class="topbar-env-badge" style="font-size:10.5px;padding:2px 8px;color: ${CURRENT_ENV_CONFIG.color}; background: ${CURRENT_ENV_CONFIG.bgColor}; border: 1px solid ${CURRENT_ENV_CONFIG.borderColor};">
                  ${CURRENT_ENV_CONFIG.badge}
                </span>
              ` : ''}
            </div>
          </div>

          ${activeCls ? `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;padding-top:8px;border-top:1px solid var(--border-color);width:100%;">
              <button type="button" onclick="openClassroomSwitcherSheet()" style="flex:1;min-width:0;max-width:fit-content;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;border-radius:99px;min-height:32px;padding:4px 11px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:5px;" title="Switch Classroom">
                <span style="flex-shrink:0;">🏫</span>
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(activeCls.name)} (${escapeHtml(activeCls.code)})</span>
                <span style="flex-shrink:0;">▾</span>
              </button>
              <button type="button" class="btn-add-child-header" onclick="openAssignClassroomTaskModal()" title="Assign Task" style="height:32px;min-height:32px;padding:0 12px;border-radius:8px;font-size:12px;font-weight:700;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;flex-shrink:0;">
                <span>➕</span> <span>Assign Task</span>
              </button>
            </div>
          ` : ''}
        </header>

        <!-- Main Content Area -->
        <main class="dashboard-content">
          ${activeTeacherTab === 'help' ? `
            ${renderTeacherHelpTab(currentUser, classrooms, activeCls)}
          ` : activeTeacherTab === 'support' ? `
            ${renderTeacherSupportTab(currentUser, activeCls)}
          ` : activeTeacherTab === 'classrooms' ? `
            ${renderTeacherClassroomsDirectory(classrooms, archivedClassrooms, activeCls)}
          ` : !activeCls ? `
            <div class="card" style="padding:40px 20px;text-align:center;">
              <div style="font-size:42px;margin-bottom:10px;">🏫</div>
              <h2 style="margin:0 0 8px;font-size:18px;font-weight:800;">Create Your First Classroom</h2>
              <p style="color:var(--text-muted);font-size:13.5px;max-width:440px;margin:0 auto 18px;">
                Set up a classroom with your syllabus, get a shareable Class Code (CLS-XXX), approve students, and assign tasks with Google Drive links.
              </p>
              <button onclick="openCreateClassroomModal()" class="btn btn-primary">➕ Create Classroom</button>
            </div>
          ` : `
            ${activeTeacherTab === 'overview' ? `
              <!-- Slim Class Info Bar (Dashboard only) -->
              <div style="background:linear-gradient(135deg,#059669,#0f766e);color:#fff;border-radius:16px;padding:16px 18px;margin-bottom:16px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
                <div>
                  <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.6px;opacity:0.85;font-weight:700;">
                    ${escapeHtml(activeCls.institution || 'Classroom')} • ${escapeHtml(activeCls.syllabus || 'General')}${activeCls.grade && activeCls.grade !== 'general' ? ` • Class ${escapeHtml(activeCls.grade)}` : ''}${activeCls.subject ? ` • ${escapeHtml(activeCls.subject)}` : ''}
                  </div>
                  <h2 style="margin:4px 0;font-size:19px;font-weight:900;">${escapeHtml(activeCls.name)}</h2>
                  ${activeCls.description ? `<div style="font-size:12.5px;opacity:0.9;">${escapeHtml(activeCls.description)}</div>` : ''}
                </div>
                <div style="display:flex;flex-direction:column;align-items:stretch;gap:8px;min-width:230px;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;background:rgba(255,255,255,0.14);padding:8px 12px;border-radius:12px;">
                    <div>
                      <div style="font-size:10px;text-transform:uppercase;opacity:0.85;line-height:1.2;">Class Code</div>
                      <div style="font-size:16px;font-weight:900;letter-spacing:1.5px;line-height:1.25;">${escapeHtml(activeCls.code)}</div>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                      <button type="button" onclick="copyClassroomCode('${escapeHtml(activeCls.code)}', this)" class="btn" title="Copy Class Code" style="background:#fff;color:#065f46;font-size:11.5px;font-weight:800;padding:6px 10px;display:inline-flex;align-items:center;gap:4px;">
                        📋 Code
                      </button>
                      <button type="button" onclick="copyClassroomJoinLink('${escapeHtml(activeCls.code)}', this)" class="btn" title="Copy Join Link" style="background:#fff;color:#065f46;font-size:11.5px;font-weight:800;padding:6px 10px;display:inline-flex;align-items:center;gap:4px;">
                        🔗 Link
                      </button>
                    </div>
                  </div>
                  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
                    <button onclick="openCreateClassroomModal('${escapeHtml(activeCls.id)}')" class="btn" style="background:rgba(255,255,255,0.18);color:#fff;font-size:11px;font-weight:700;padding:5px 8px;border:1px solid rgba(255,255,255,0.28);display:inline-flex;align-items:center;justify-content:center;gap:4px;">✏️ Edit</button>
                    <button onclick="handleArchiveClassroom('${escapeHtml(activeCls.id)}')" class="btn" style="background:rgba(255,255,255,0.18);color:#fff;font-size:11px;font-weight:700;padding:5px 8px;border:1px solid rgba(255,255,255,0.28);display:inline-flex;align-items:center;justify-content:center;gap:4px;">📦 Archive</button>
                    <button onclick="handleDeleteClassroom('${escapeHtml(activeCls.id)}')" class="btn" style="background:rgba(225,29,72,0.85);color:#fff;font-size:11px;font-weight:700;padding:5px 8px;border:1px solid rgba(255,255,255,0.2);display:inline-flex;align-items:center;justify-content:center;gap:4px;">🗑️ Delete</button>
                  </div>
                </div>
              </div>

              <!-- Slim Single-Row KPI Summary -->
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px;margin-bottom:12px;">
                <div class="card" onclick="switchTeacherHubTab('students')" style="padding:8px 12px;border-radius:10px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span style="font-size:11px;color:var(--text-muted);font-weight:700;white-space:nowrap;">🎓 Students</span>
                  <strong style="font-size:15px;font-weight:900;color:var(--text-main);">${activeStudents.length}</strong>
                </div>
                <div class="card" style="padding:8px 12px;border-radius:10px;border-left:3px solid #d97706;display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span style="font-size:11px;color:#b45309;font-weight:700;white-space:nowrap;">🚪 Requests</span>
                  <strong style="font-size:15px;font-weight:900;color:#b45309;">${pendingJoins.length}</strong>
                </div>
                <div class="card" onclick="switchTeacherHubTab('tasks')" style="padding:8px 12px;border-radius:10px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span style="font-size:11px;color:var(--text-muted);font-weight:700;white-space:nowrap;">📝 Tasks</span>
                  <strong style="font-size:15px;font-weight:900;color:var(--text-main);">${groupedAssignmentsCount}</strong>
                </div>
                <div class="card" style="padding:8px 12px;border-radius:10px;display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span style="font-size:11px;color:#059669;font-weight:700;white-space:nowrap;">📈 Done</span>
                  <strong style="font-size:15px;font-weight:900;color:#059669;">${completionPct}%</strong>
                </div>
                <div class="card" onclick="openTeacherTasksWithFilter('active_week','submitted')" style="padding:8px 12px;border-radius:10px;border-left:3px solid #7c3aed;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span style="font-size:11px;color:#6d28d9;font-weight:700;white-space:nowrap;">🔔 Review</span>
                  <strong style="font-size:15px;font-weight:900;color:#6d28d9;">${reviewQueue.length}</strong>
                </div>
              </div>
            ` : ''}

            <div class="card" style="padding:16px;">

          ${activeTeacherTab === 'overview' ? `
            ${renderTeacherInteractiveWidgets(activeCls, activeStudents, clsTasks, weeklyTaskData)}
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;">
              <!-- Pending Join Requests -->
              <div style="border:1px solid #fde68a;background:#fffbeb;border-radius:12px;padding:14px;">
                <div style="font-size:13px;font-weight:800;margin-bottom:8px;">🚪 Pending Join Requests (${pendingJoins.length})</div>
                ${pendingJoins.length === 0 ? `<div style="font-size:12px;color:var(--text-muted);">No pending join requests.</div>` : pendingJoins.map(req => {
                  const meta = getEnrollmentDisplayMeta(req);
                  return `
                  <div style="background:#fff;padding:10px;border-radius:10px;border:1px solid #fde68a;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                    <div style="min-width:160px;">
                      <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                        <span style="font-size:13px;font-weight:800;">${meta.avatar} ${escapeHtml(req.studentName)}</span>
                        ${meta.gradeLabel ? `<span style="font-size:10px;font-weight:700;background:#eef2ff;color:#4f46e5;padding:1px 6px;border-radius:99px;">${escapeHtml(meta.gradeLabel)}</span>` : ''}
                        ${meta.syllabusShort ? `<span style="font-size:10px;font-weight:700;background:#ecfdf5;color:#059669;padding:1px 6px;border-radius:99px;">${escapeHtml(meta.syllabusShort)}</span>` : ''}
                      </div>
                      <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">
                        ${meta.familyName ? `🏡 ${escapeHtml(meta.familyName)} • ` : ''}Parent: ${escapeHtml(meta.parentName)}
                      </div>
                    </div>
                    <div style="display:flex;gap:5px;align-items:center;">
                      <button onclick="openJoinRequestDetailsModal('${escapeHtml(req.id)}')" class="btn btn-secondary" style="padding:4px 8px;font-size:11px;" title="View Student Details">ℹ️ Details</button>
                      <button onclick="handleTeacherApproveEnrollment('${escapeHtml(req.id)}')" class="btn btn-primary" style="padding:4px 10px;font-size:11px;">✓ Approve</button>
                      <button onclick="handleTeacherRemoveEnrollment('${escapeHtml(req.id)}','${escapeHtml(req.studentName)}')" class="btn btn-secondary" style="padding:4px 8px;font-size:11px;">✕</button>
                    </div>
                  </div>
                `;
                }).join('')}
              </div>

              <!-- Homework Review Queue -->
              <div style="border:1px solid #ddd6fe;background:#f5f3ff;border-radius:12px;padding:14px;">
                <div style="font-size:13px;font-weight:800;margin-bottom:8px;">📥 Homework Review Queue (${reviewQueue.length})</div>
                ${reviewQueue.length === 0 ? `<div style="font-size:12px;color:var(--text-muted);">All submitted homework reviewed!</div>` : reviewQueue.map(t => {
                  const st = store.getUserById(t.childId);
                  return `
                    <div style="background:#fff;padding:10px;border-radius:10px;border:1px solid #ddd6fe;display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                      <div>
                        <div style="font-size:12.5px;font-weight:700;">${escapeHtml(st ? st.name : 'Student')} • ${escapeHtml(t.title)}</div>
                        <div style="font-size:11px;color:var(--text-muted);">⭐ +${t.points || 10} pts</div>
                      </div>
                      <div style="display:flex;gap:6px;">
                        <button onclick="handleTeacherApproveTask('${escapeHtml(t.id)}')" class="btn btn-primary" style="padding:4px 10px;font-size:11px;">✓ Approve</button>
                        <button onclick="handleTeacherRevisionTask('${escapeHtml(t.id)}')" class="btn btn-secondary" style="padding:4px 8px;font-size:11px;">↩️</button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>

              <!-- Leaderboard & Needs Attention -->
              <div style="border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:12px;padding:14px;">
                <div style="font-size:13px;font-weight:800;margin-bottom:8px;">🏆 Top Performers & Follow-Up</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                  <div style="background:var(--bg-surface);padding:10px;border-radius:10px;border:1px solid var(--border-color);">
                    <div style="font-size:10.5px;font-weight:800;color:#059669;margin-bottom:6px;">🌟 TOP PERFORMERS</div>
                    ${topPerformers.length === 0 ? `<div style="font-size:11px;color:var(--text-muted);">No data yet</div>` : topPerformers.map((s, i) => `
                      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
                        <span>${i + 1}. ${escapeHtml(s.studentName)}</span>
                        <strong>${s.pts} pts</strong>
                      </div>
                    `).join('')}
                  </div>
                  <div style="background:var(--bg-surface);padding:10px;border-radius:10px;border:1px solid var(--border-color);">
                    <div style="font-size:10.5px;font-weight:800;color:#e11d48;margin-bottom:6px;">⚠️ PENDING WORK</div>
                    ${needsAttention.length === 0 ? `<div style="font-size:11px;color:var(--text-muted);">All caught up!</div>` : needsAttention.map(s => `
                      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
                        <span>${escapeHtml(s.studentName)}</span>
                        <span style="color:#e11d48;font-weight:700;">${s.pendingCount} due</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>

              <!-- Quick Notice & Report Sign-Off Tracker -->
              <div style="border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:10px;">
                <div style="font-size:13px;font-weight:800;">📢 Quick Notice / Material Link</div>
                <form onsubmit="handlePostTeacherNotice(event)" style="display:flex;flex-direction:column;gap:6px;">
                  <input id="teacher-quick-notice-msg" required placeholder="Type class announcement..." style="padding:8px 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;">
                  <div style="display:flex;gap:6px;">
                    <input id="teacher-quick-notice-link" type="url" placeholder="Optional Google Drive link..." style="flex:1;padding:8px 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12px;">
                    <button type="submit" class="btn btn-primary" style="font-size:12px;">Post</button>
                  </div>
                </form>
                <div style="border-top:1px solid var(--border-color);padding-top:8px;">
                  <div style="font-size:12px;font-weight:800;margin-bottom:4px;">👨‍👩‍👧 Parent Report Sign-Offs (${reports.length})</div>
                  ${reports.slice(0, 3).map(r => `
                    <span style="display:inline-block;margin:2px 4px 2px 0;font-size:11px;padding:3px 8px;border-radius:6px;background:${r.acknowledgedByParent ? '#ecfdf5' : '#fffbeb'};color:${r.acknowledgedByParent ? '#065f46' : '#92400e'};border:1px solid ${r.acknowledgedByParent ? '#a7f3d0' : '#fde68a'};">
                      ${r.acknowledgedByParent ? '✍️' : '⏳'} ${escapeHtml(r.studentName)}
                    </span>
                  `).join('') || `<span style="font-size:11px;color:var(--text-muted);">No reports sent yet.</span>`}
                </div>
              </div>
            </div>
          ` : activeTeacherTab === 'students' ? `
            <div style="display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span style="font-size:15px;font-weight:900;color:var(--text-main);">🎓 Enrolled Students</span>
                  <span style="font-size:11.5px;font-weight:800;background:#eef2ff;color:#4f46e5;padding:2px 9px;border-radius:99px;">${activeStudents.length}</span>
                </div>
                <input type="text" value="${escapeHtml(teacherStudentSearch)}" oninput="filterTeacherStudentsList(this.value)" placeholder="🔍 Search student or parent..." style="height:36px;box-sizing:border-box;padding:0 12px;border:1px solid var(--border-color);border-radius:10px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);flex:1;min-width:190px;max-width:280px;">
              </div>
              <div id="teacher-students-empty" style="display:${filteredStudents.length === 0 ? 'block' : 'none'};font-size:13px;color:var(--text-muted);padding:20px;text-align:center;border:1px dashed var(--border-color);border-radius:12px;">No enrolled students found.</div>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,310px),1fr));gap:12px;">
                ${activeStudents.map(s => {
                  const stStat = studentStats.find(x => x.studentId === s.studentId) || { total: 0, doneCount: 0, pts: 0 };
                  const stPct = stStat.total > 0 ? Math.round((stStat.doneCount / stStat.total) * 100) : 0;
                  const meta = getEnrollmentDisplayMeta(s);
                  const q = teacherStudentSearch.trim().toLowerCase();
                  const searchStr = `${s.studentName || ''} ${s.parentName || ''} ${meta.familyName || ''}`;
                  const isVisible = !q || searchStr.toLowerCase().includes(q);
                  return `
                    <div class="teacher-student-card" data-search="${escapeHtml(searchStr)}" style="border:1px solid var(--border-color);background:var(--bg-surface);border-radius:14px;overflow:hidden;display:${isVisible ? 'flex' : 'none'};flex-direction:column;box-shadow:0 2px 8px rgba(15,23,42,0.04);">
                      <div style="padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
                        <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                          <div style="width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#eef2ff,#e0e7ff);border:1px solid #c7d2fe;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;">${meta.avatar}</div>
                          <div style="min-width:0;flex:1;">
                            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                              <span style="font-size:14.5px;font-weight:800;color:var(--text-main);line-height:1.2;">${escapeHtml(s.studentName)}</span>
                              ${meta.gradeLabel ? `<span style="font-size:10px;font-weight:800;background:#eef2ff;color:#4f46e5;padding:2px 7px;border-radius:99px;white-space:nowrap;">${escapeHtml(meta.gradeLabel)}</span>` : ''}
                            </div>
                            <div style="font-size:11.5px;color:var(--text-muted);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                              ${meta.familyName ? `🏡 ${escapeHtml(meta.familyName)} • ` : ''}${escapeHtml(meta.parentName)}
                            </div>
                          </div>
                        </div>
                        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex-shrink:0;">
                          <span style="font-size:11px;font-weight:800;background:#ecfdf5;color:#059669;border:1px solid #a7f3d0;padding:2px 8px;border-radius:99px;white-space:nowrap;">✓ ${stStat.doneCount}/${stStat.total} (${stPct}%)</span>
                          <span style="font-size:11px;font-weight:800;background:#fffbeb;color:#d97706;border:1px solid #fde68a;padding:2px 8px;border-radius:99px;white-space:nowrap;">⭐ ${stStat.pts} pts</span>
                        </div>
                      </div>
                      <div style="height:3px;background:#e2e8f0;width:100%;">
                        <div style="height:100%;width:${stPct}%;background:linear-gradient(90deg,#10b981,#4f46e5);transition:width 0.3s ease;"></div>
                      </div>
                      <div style="display:flex;align-items:center;gap:6px;padding:8px 12px;background:var(--bg-surface-alt);border-top:1px solid var(--border-color);">
                        <button type="button" onclick="openAssignClassroomTaskModal('${escapeHtml(s.studentId)}')" class="btn btn-secondary" style="flex:1;height:34px;padding:0 10px;font-size:12px;font-weight:700;background:#eef2ff;color:#4f46e5;border:1px solid #c7d2fe;display:inline-flex;align-items:center;justify-content:center;gap:4px;">➕ Task</button>
                        <button type="button" onclick="openSendProgressReportModal('${escapeHtml(s.studentId)}')" class="btn btn-secondary" style="flex:1;height:34px;padding:0 10px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;gap:4px;">📄 Report</button>
                        <button type="button" onclick="openJoinRequestDetailsModal('${escapeHtml(s.id)}')" class="btn btn-secondary" style="width:34px;height:34px;padding:0;font-size:13px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;" title="Student Details">ℹ️</button>
                        <button type="button" onclick="handleTeacherRemoveEnrollment('${escapeHtml(s.id)}','${escapeHtml(s.studentName)}')" class="btn btn-secondary" style="width:34px;height:34px;padding:0;font-size:13px;color:#e11d48;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;" title="Remove Student">🚪</button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          ` : activeTeacherTab === 'tasks' ? (() => {
            const scopedTasks = teacherTaskWeekScope === 'due_today'
              ? weeklyTaskData.dueTodayTasks
              : teacherTaskWeekScope === 'overdue'
                ? weeklyTaskData.overdueTasks
                : teacherTaskWeekScope === 'completed_week'
                  ? weeklyTaskData.completedThisWeekTasks
                  : teacherTaskWeekScope === 'all_history'
                    ? clsTasks
                    : weeklyTaskData.activeTasks;

            const groupedAssignments = getGroupedClassroomAssignments(scopedTasks, clsTasks);
            const studentFilteredTasks = scopedTasks.filter(t => {
              if (teacherTaskStudentFilter && t.childId !== teacherTaskStudentFilter) return false;
              if (teacherTaskStatusFilter === 'completed' && t.status !== 'completed') return false;
              if (teacherTaskStatusFilter === 'submitted' && t.status !== 'submitted') return false;
              if (teacherTaskStatusFilter === 'pending' && (t.status === 'completed' || t.status === 'submitted')) return false;
              return true;
            });
            const selStudentTasks = teacherTaskStudentFilter ? scopedTasks.filter(t => t.childId === teacherTaskStudentFilter) : scopedTasks;
            const selStudentCompletedWeek = teacherTaskStudentFilter
              ? weeklyTaskData.completedThisWeekTasks.filter(t => t.childId === teacherTaskStudentFilter)
              : weeklyTaskData.completedThisWeekTasks;
            const stDone = teacherTaskWeekScope === 'active_week'
              ? selStudentCompletedWeek.length
              : selStudentTasks.filter(t => t.status === 'completed').length;
            const stRev = selStudentTasks.filter(t => t.status === 'submitted').length;
            const stPend = selStudentTasks.filter(t => t.status !== 'completed' && t.status !== 'submitted').length;

            return `
            <div style="display:flex;flex-direction:column;gap:12px;">
              <!-- Row 1: View Toggle + Single Week/Due Dropdown -->
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
                <div style="display:inline-flex;background:var(--bg-surface-alt);padding:3px;border-radius:10px;border:1px solid var(--border-color);gap:4px;">
                  <button type="button" onclick="teacherTaskViewMode='grouped';renderApp();" class="btn ${teacherTaskViewMode === 'grouped' ? 'btn-primary' : 'btn-secondary'}" style="height:32px;padding:0 12px;font-size:12px;font-weight:700;">
                    📚 By Assignment (${groupedAssignments.length})
                  </button>
                  <button type="button" onclick="teacherTaskViewMode='student';renderApp();" class="btn ${teacherTaskViewMode === 'student' ? 'btn-primary' : 'btn-secondary'}" style="height:32px;padding:0 12px;font-size:12px;font-weight:700;">
                    🎓 By Student
                  </button>
                </div>
                <select onchange="teacherTaskWeekScope=this.value;if(this.value==='completed_week'&&(teacherTaskStatusFilter==='submitted'||teacherTaskStatusFilter==='pending')){teacherTaskStatusFilter='all';}else if((this.value==='active_week'||this.value==='due_today'||this.value==='overdue')&&teacherTaskStatusFilter==='completed'){teacherTaskStatusFilter='all';}renderApp();" title="Filter by Week or Due Date" style="height:36px;min-height:36px;box-sizing:border-box;padding:6px 12px;line-height:1.35;border:1px solid var(--border-color);border-radius:10px;font-size:12px;font-weight:700;font-family:inherit;background:var(--bg-surface);color:var(--text-main);">
                  <option value="active_week" ${teacherTaskWeekScope === 'active_week' ? 'selected' : ''}>📅 Active Week (${weeklyTaskData.activeTasks.length})</option>
                  <option value="due_today" ${teacherTaskWeekScope === 'due_today' ? 'selected' : ''}>🟡 Due Today (${weeklyTaskData.dueTodayTasks.length})</option>
                  <option value="overdue" ${teacherTaskWeekScope === 'overdue' ? 'selected' : ''}>🔴 Overdue (${weeklyTaskData.overdueTasks.length})</option>
                  <option value="completed_week" ${teacherTaskWeekScope === 'completed_week' ? 'selected' : ''}>✅ Done This Week (${weeklyTaskData.completedThisWeekTasks.length})</option>
                  <option value="all_history" ${teacherTaskWeekScope === 'all_history' ? 'selected' : ''}>🗂️ All History (${clsTasks.length})</option>
                </select>
              </div>

              ${teacherTaskViewMode === 'grouped' ? `
                ${groupedAssignments.length === 0 ? `<div style="font-size:13px;color:var(--text-muted);padding:18px;text-align:center;border:1px dashed var(--border-color);border-radius:12px;">No tasks found in this view.</div>` : groupedAssignments.map(g => {
                  const t = g.sample;
                  const firstSt = store.getUserById(t.childId);
                  const scopeLabel = g.total === 1
                    ? `👤 ${escapeHtml(firstSt ? firstSt.name : '1 Student')} only`
                    : (t.targetScope === 'all' ? `👥 Whole Class (${g.total})` : `🎯 ${g.total} Students`);
                  const dueBadge = getClassroomDueBadgeHtml({ ...t, status: g.completed === g.total ? 'completed' : 'pending' });
                  return `
                    <div style="border:1px solid var(--border-color);border-radius:12px;padding:12px 14px;background:var(--bg-surface-alt);display:flex;flex-direction:column;gap:8px;">
                      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:8px;">
                        <div>
                          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                            <span style="font-size:14px;font-weight:800;color:var(--text-main);">${t.subjectIcon || '📝'} ${escapeHtml(t.title)}</span>
                            <span style="font-size:10.5px;font-weight:700;background:#eef2ff;color:#4f46e5;padding:2px 8px;border-radius:99px;">${scopeLabel}</span>
                            ${dueBadge}
                            <span style="font-size:11px;font-weight:700;color:#d97706;">⭐ +${t.points || 10} pts</span>
                          </div>
                          ${t.description ? `<div style="font-size:12px;color:var(--text-muted);margin-top:3px;">${escapeHtml(t.description)}</div>` : ''}
                          <div style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">
                            ${escapeHtml(t.subjectName || '')} • ${escapeHtml(t.taskTypeName || t.category || 'Task')} • Due: ${escapeHtml(t.date || '')}
                          </div>
                          ${t.attachmentUrl ? `<a href="${escapeHtml(t.attachmentUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:11.5px;color:#4f46e5;font-weight:700;display:inline-block;margin-top:4px;">📎 Open Worksheet Link</a>` : ''}
                        </div>
                        <div style="display:flex;gap:6px;align-items:center;">
                          <button onclick="openTaskBatchStudentsModal('${escapeHtml(g.key)}')" class="btn btn-primary" style="font-size:11.5px;padding:6px 10px;">
                            👥 Track &amp; Review (${g.total})
                          </button>
                          <button onclick="handleDeleteTaskBatch('${escapeHtml(g.key)}')" class="btn btn-secondary" style="font-size:11.5px;padding:6px 8px;color:#dc2626;" title="Delete Unfinished Tasks">🗑️</button>
                        </div>
                      </div>
                      <div style="display:flex;flex-wrap:wrap;gap:8px;font-size:11.5px;font-weight:700;padding-top:6px;border-top:1px solid var(--border-color);">
                        <span style="color:#059669;">✅ ${g.completed} Done</span>
                        <span style="color:#6d28d9;">🔔 ${g.submitted} Review</span>
                        <span style="color:#b45309;">⏳ ${g.pending} Pending</span>
                      </div>
                    </div>
                  `;
                }).join('')}
              ` : `
                <!-- Row 2: Unified Student Selector + Interactive Status Count Pills -->
                <div style="display:flex;flex-direction:column;gap:8px;background:var(--bg-surface-alt);padding:10px 12px;border-radius:12px;border:1px solid var(--border-color);">
                  <div style="position:relative;width:100%;">
                    <button type="button" onclick="toggleTeacherStudentDropdown()" style="width:100%;height:36px;padding:0 12px;border:1px solid var(--border-color);border-radius:9px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);display:flex;align-items:center;justify-content:space-between;cursor:pointer;font-weight:700;">
                      <span>${teacherTaskStudentFilter ? `🎓 ${escapeHtml((activeStudents.find(s => s.studentId === teacherTaskStudentFilter) || {}).studentName || 'Student')}` : `👥 All Enrolled Students (${activeStudents.length})`}</span>
                      <span style="font-size:11px;color:var(--text-muted);">▾</span>
                    </button>
                    <div id="teacher-student-dropdown-menu" style="display:none;position:absolute;top:40px;left:0;right:0;z-index:50;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:10px;box-shadow:0 12px 28px rgba(15,23,42,0.16);padding:6px;flex-direction:column;gap:4px;">
                      <input id="teacher-student-dropdown-search" type="text" oninput="filterTeacherStudentDropdown(this.value)" placeholder="🔍 Search student name..." style="width:100%;height:34px;padding:0 9px;border:1px solid var(--border-color);border-radius:7px;font-size:12px;font-family:inherit;background:var(--bg-surface-alt);box-sizing:border-box;">
                      <div style="max-height:170px;overflow-y:auto;display:flex;flex-direction:column;gap:2px;">
                        <button type="button" class="teacher-student-dd-item" data-label="all enrolled students" onclick="selectTeacherStudentFromDropdown('')" style="width:100%;text-align:left;padding:7px 9px;border:none;border-radius:7px;font-size:12px;font-family:inherit;cursor:pointer;display:flex;justify-content:space-between;align-items:center;background:${!teacherTaskStudentFilter ? '#eef2ff' : 'transparent'};color:${!teacherTaskStudentFilter ? '#4f46e5' : 'var(--text-main)'};font-weight:${!teacherTaskStudentFilter ? '800' : '600'};">
                          <span>👥 All Enrolled Students (${activeStudents.length})</span>
                          ${!teacherTaskStudentFilter ? '<span>✓</span>' : ''}
                        </button>
                        ${activeStudents.map(s => {
                          const isSel = teacherTaskStudentFilter === s.studentId;
                          return `
                            <button type="button" class="teacher-student-dd-item" data-label="${escapeHtml(s.studentName)} ${escapeHtml(s.parentName)}" onclick="selectTeacherStudentFromDropdown('${escapeHtml(s.studentId)}')" style="width:100%;text-align:left;padding:7px 9px;border:none;border-radius:7px;font-size:12px;font-family:inherit;cursor:pointer;display:flex;justify-content:space-between;align-items:center;background:${isSel ? '#eef2ff' : 'transparent'};color:${isSel ? '#4f46e5' : 'var(--text-main)'};font-weight:${isSel ? '800' : '600'};">
                              <span>🎓 ${escapeHtml(s.studentName)} <span style="font-size:10.5px;color:var(--text-muted);font-weight:500;">(${escapeHtml(s.parentName)})</span></span>
                              ${isSel ? '<span>✓</span>' : ''}
                            </button>
                          `;
                        }).join('')}
                      </div>
                    </div>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                    ${[
                      { id: 'all', label: `All (${selStudentTasks.length})` },
                      { id: 'submitted', label: `🔔 Review (${stRev})` },
                      { id: 'pending', label: `⏳ Pending (${stPend})` },
                      { id: 'completed', label: `✅ Done (${stDone})` }
                    ].map(f => `
                      <button type="button" onclick="if('${f.id}'==='completed'&&teacherTaskWeekScope==='active_week'){teacherTaskWeekScope='completed_week';}else if(('${f.id}'==='submitted'||'${f.id}'==='pending')&&teacherTaskWeekScope==='completed_week'){teacherTaskWeekScope='active_week';}teacherTaskStatusFilter='${f.id}';renderApp();" class="btn ${teacherTaskStatusFilter === f.id ? 'btn-primary' : 'btn-secondary'}" style="height:32px;padding:0 11px;font-size:11.5px;font-weight:700;border-radius:99px;">${f.label}</button>
                    `).join('')}
                  </div>
                </div>

                ${studentFilteredTasks.length === 0 ? `<div style="font-size:13px;color:var(--text-muted);padding:16px;">No matching tasks found for this filter.</div>` : studentFilteredTasks.map(t => {
                  const st = store.getUserById(t.childId);
                  return `
                    <div style="border:1px solid var(--border-color);border-radius:12px;padding:10px 12px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
                      <div>
                        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13.5px;font-weight:800;">
                          <span>${t.subjectIcon || '📝'} ${escapeHtml(t.title)}</span>
                          ${getClassroomDueBadgeHtml(t)}
                          <span style="font-size:11px;color:#d97706;">(⭐ +${t.points || 10} pts)</span>
                        </div>
                        ${t.description ? `<div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${escapeHtml(t.description)}</div>` : ''}
                        <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">
                          Student: <strong>${escapeHtml(st ? st.name : 'Student')}</strong> • Due: ${escapeHtml(t.date || '')} • Status: <strong>${escapeHtml(t.status)}</strong>
                        </div>
                      </div>
                      <div style="display:flex;gap:6px;align-items:center;">
                        ${t.status === 'submitted' ? `
                          <button onclick="handleTeacherApproveTask('${escapeHtml(t.id)}')" class="btn btn-primary" style="font-size:11.5px;padding:5px 10px;">✓ Approve</button>
                          <button onclick="handleTeacherRevisionTask('${escapeHtml(t.id)}')" class="btn btn-secondary" style="font-size:11.5px;padding:5px 8px;">↩️</button>
                        ` : ''}
                        ${t.status !== 'completed' ? `<button onclick="handleDeleteSingleClassroomTask('${escapeHtml(t.id)}','${escapeHtml(t.title)}')" class="btn btn-secondary" style="font-size:11.5px;padding:5px 8px;color:#dc2626;" title="Delete Task">🗑️</button>` : ''}
                      </div>
                    </div>
                  `;
                }).join('')}
              `}
            </div>
            `;
          })() : activeTeacherTab === 'notices' ? `
            ${renderTeacherNoticesTab(notices)}
          ` : activeTeacherTab === 'analytics' ? `
            ${renderClassroomReportsCenter(activeCls, activeStudents, clsTasks, reports)}
          ` : `
            <div style="display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
                <div style="display:flex;flex-wrap:wrap;gap:8px;">
                  <button onclick="openSendProgressReportModal()" class="btn btn-primary" style="font-size:12px;">📄 Publish Progress Report to Parent</button>
                  <button onclick="exportClassroomCsv()" class="btn btn-secondary" style="font-size:12px;">⬇️ Export CSV Report</button>
                </div>
              </div>

              ${reports.length > 0 ? `
                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:var(--bg-surface-alt);padding:9px 12px;border-radius:12px;border:1px solid var(--border-color);">
                  <input type="text" value="${escapeHtml(teacherParentCardSearch)}" oninput="filterTeacherParentCardsList(this.value)" placeholder="🔍 Search student, period, or remarks..." style="flex:1;min-width:190px;height:36px;box-sizing:border-box;padding:0 12px;border:1px solid var(--border-color);border-radius:9px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);">
                  <div style="display:flex;gap:5px;flex-wrap:wrap;">
                    ${[
                      { id: 'all', label: `All (${reports.length})` },
                      { id: 'awaiting', label: `⏳ Awaiting (${reports.filter(r => !r.acknowledgedByParent).length})` },
                      { id: 'signed', label: `✍️ Signed (${reports.filter(r => r.acknowledgedByParent).length})` }
                    ].map(f => `
                      <button type="button" onclick="teacherParentCardStatusFilter='${f.id}';renderApp();" class="btn ${teacherParentCardStatusFilter === f.id ? 'btn-primary' : 'btn-secondary'}" style="height:32px;padding:0 10px;font-size:11.5px;font-weight:700;border-radius:99px;">${f.label}</button>
                    `).join('')}
                  </div>
                </div>
              ` : ''}

              ${reports.length === 0 ? `<div style="font-size:13px;color:var(--text-muted);">No progress reports published yet.</div>` : (() => {
                const q = teacherParentCardSearch.trim().toLowerCase();
                let anyVisible = false;
                const cardsHtml = reports.map(r => {
                  const statusKey = r.acknowledgedByParent ? 'signed' : 'awaiting';
                  const searchStr = `${r.studentName || ''} ${r.periodLabel || ''} ${r.remarks || ''}`;
                  const matchesStatus = teacherParentCardStatusFilter === 'all' || statusKey === teacherParentCardStatusFilter;
                  const matchesSearch = !q || searchStr.toLowerCase().includes(q);
                  const isVisible = matchesStatus && matchesSearch;
                  if (isVisible) anyVisible = true;
                  return `
                    <div class="teacher-parent-card-item" data-status="${statusKey}" data-search="${escapeHtml(searchStr)}" style="border:1px solid var(--border-color);border-radius:12px;padding:12px 14px;display:${isVisible ? 'flex' : 'none'};flex-direction:column;gap:8px;background:var(--bg-surface);">
                      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
                        <div style="font-size:14px;font-weight:800;color:var(--text-main);">${escapeHtml(r.studentName)} — ${escapeHtml(r.periodLabel)}</div>
                        <span style="font-size:11px;font-weight:800;padding:3px 9px;border-radius:99px;background:${r.acknowledgedByParent ? '#ecfdf5' : '#fffbeb'};color:${r.acknowledgedByParent ? '#059669' : '#b45309'};border:1px solid ${r.acknowledgedByParent ? '#a7f3d0' : '#fde68a'};">
                          ${r.acknowledgedByParent ? '✍️ Signed by Parent' : '⏳ Awaiting Parent Sign-off'}
                        </span>
                      </div>
                      <div style="font-size:12.5px;color:var(--text-muted);line-height:1.45;">"${escapeHtml(r.remarks)}"</div>
                      ${!r.acknowledgedByParent ? `
                        <div style="display:flex;justify-content:flex-end;gap:6px;padding-top:8px;border-top:1px solid var(--border-color);">
                          <button type="button" onclick="openSendProgressReportModal(null, '${escapeHtml(r.id)}')" class="btn btn-secondary" style="height:32px;padding:0 11px;font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;gap:4px;">✏️ Edit</button>
                          <button type="button" onclick="handleDeleteProgressReport('${escapeHtml(r.id)}', '${escapeHtml(r.studentName)}')" class="btn btn-secondary" style="height:32px;padding:0 11px;font-size:11.5px;font-weight:700;color:#dc2626;display:inline-flex;align-items:center;gap:4px;">🗑️ Delete</button>
                        </div>
                      ` : ''}
                    </div>
                  `;
                }).join('');
                return `<div id="teacher-parent-cards-empty" style="display:${anyVisible ? 'none' : 'block'};font-size:13px;color:var(--text-muted);padding:18px;text-align:center;border:1px dashed var(--border-color);border-radius:12px;">No matching progress cards found.</div>${cardsHtml}`;
              })()}
            </div>
          `}
            </div>
          `}
        </main>
      </div>
    </div>
  `;
}
