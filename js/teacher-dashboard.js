/**
 * Kids Study Tracker - Modular Teacher & Classroom Hub
 * Plug-and-play module controlled by data/classroom-config.json
 */

const teacherUiState = {
  activeClassroomId: null,
  activeTab: 'overview', // 'overview' | 'students' | 'tasks' | 'notices' | 'reports' | 'analytics' | 'classrooms'
  classroomsSubTab: 'active', // 'active' | 'archived'
  studentSearch: '',
  parentCardSearch: '',
  parentCardStatusFilter: 'all', // 'all' | 'awaiting' | 'signed'
  taskViewMode: 'grouped', // 'grouped' | 'student'
  taskWeekScope: 'active_week', // 'active_week' | 'due_today' | 'overdue' | 'completed_week' | 'all_history'
  taskStudentFilter: '',
  taskStatusFilter: 'all', // 'all' | 'pending' | 'submitted' | 'completed'
  activityChartMode: 'this_week', // 'this_week' | 'last_7_days'
  activitySelectedDay: '',
  reportSubTab: 'tasks_log', // 'tasks_log' | 'students' | 'assignments' | 'parent_cards'
  reportDatePreset: 'this_month', // 'this_week' | 'this_month' | 'all_time' | 'custom'
  reportStartDate: '',
  reportEndDate: '',
  reportStudentFilter: '',
  reportSubjectFilter: '',
  reportStatusFilter: 'all',
  reportSearch: '',
  reportRowLimit: 25 // 25 | 50 | 0 (all)
};

// Keep global variable aliases synced with teacherUiState for backward compatibility
[
  ['activeTeacherClassroomId', 'activeClassroomId'],
  ['activeTeacherTab', 'activeTab'],
  ['teacherClassroomsSubTab', 'classroomsSubTab'],
  ['teacherStudentSearch', 'studentSearch'],
  ['teacherParentCardSearch', 'parentCardSearch'],
  ['teacherParentCardStatusFilter', 'parentCardStatusFilter'],
  ['teacherTaskViewMode', 'taskViewMode'],
  ['teacherTaskWeekScope', 'taskWeekScope'],
  ['teacherTaskStudentFilter', 'taskStudentFilter'],
  ['teacherTaskStatusFilter', 'taskStatusFilter'],
  ['teacherActivityChartMode', 'activityChartMode'],
  ['teacherActivitySelectedDay', 'activitySelectedDay'],
  ['teacherReportSubTab', 'reportSubTab'],
  ['teacherReportDatePreset', 'reportDatePreset'],
  ['teacherReportStartDate', 'reportStartDate'],
  ['teacherReportEndDate', 'reportEndDate'],
  ['teacherReportStudentFilter', 'reportStudentFilter'],
  ['teacherReportSubjectFilter', 'reportSubjectFilter'],
  ['teacherReportStatusFilter', 'reportStatusFilter'],
  ['teacherReportSearch', 'reportSearch'],
  ['teacherReportRowLimit', 'reportRowLimit']
].forEach(([globalName, stateKey]) => {
  if (!Object.prototype.hasOwnProperty.call(window, globalName)) {
    Object.defineProperty(window, globalName, {
      get: () => teacherUiState[stateKey],
      set: (val) => { teacherUiState[stateKey] = val; },
      configurable: true
    });
  }
});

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
  filterDomItemsByQuery('.teacher-student-dd-item', query, { dataAttr: 'label' });
}

function filterTeacherStudentsList(query) {
  teacherStudentSearch = query || '';
  filterDomItemsByQuery('.teacher-student-card', teacherStudentSearch, {
    dataAttr: 'search',
    emptyId: 'teacher-students-empty'
  });
}

function filterTeacherParentCardsList(query) {
  if (query !== undefined) teacherParentCardSearch = query;
  filterDomItemsByQuery('.teacher-parent-card-item', teacherParentCardSearch, {
    dataAttr: 'search',
    emptyId: 'teacher-parent-cards-empty',
    extraMatch: card => teacherParentCardStatusFilter === 'all' || (card.dataset.status || 'awaiting') === teacherParentCardStatusFilter
  });
}


function selectTeacherStudentFromDropdown(studentId) {
  teacherTaskStudentFilter = studentId || '';
  const menu = document.getElementById('teacher-student-dropdown-menu');
  if (menu) menu.style.display = 'none';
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
