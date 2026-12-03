/**
 * Kids Study Tracker - Student / Child Dashboard Shell
 * - Header & Navigation Tabs ('hub' | 'tasks')
 * - Routes to child-widgets.js, child-tasks.js, child-classroom.js, child-modals.js
 */

var childActiveTab = 'hub'; // 'hub' | 'tasks'

function setChildActiveTab(tab, taskMode = null) {
  childActiveTab = tab;
  if (taskMode) {
    childTaskViewMode = taskMode;
  }
  renderApp();
  if (tab === 'tasks') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function renderChildHeader(currentUser, currentFamily, classroomEnabled) {
  return `
    <!-- Classic 2-Row Student Top Header -->
    <header style="background: var(--bg-surface); padding: 12px 16px; border-radius: var(--radius-md); border: 1px solid var(--border-color); margin-bottom: 16px; box-shadow: var(--shadow-sm);">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
        <div style="display: flex; align-items: center; gap: 10px; min-width: 180px; flex: 1;">
          <div style="width: 40px; height: 40px; border-radius: 12px; background: linear-gradient(135deg, #eef2ff, #e0e7ff); border: 1px solid #c7d2fe; display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0;">🎓</div>
          <div style="min-width: 0;">
            <h1 style="font-size: 17px; font-weight: 800; color: var(--text-main); margin: 0; line-height: 1.2;">Kids Study Tracker</h1>
            <span style="font-size: 11.5px; color: var(--text-muted); font-weight: 600; display: block; margin-top: 2px;">
              ${currentFamily ? `🏡 ${escapeHtml(currentFamily.name)} • ` : ''}${currentUser.syllabus && currentUser.syllabus.includes('CBSE') ? '🏛️ CBSE' : '🌴 Kerala State'} (${getGradeLabel(currentUser.grade || 7)})
            </span>
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap; flex-shrink: 0;">
          <div style="display: inline-flex; align-items: center; gap: 6px; height: 34px; box-sizing: border-box; background: var(--bg-surface-alt); border: 1px solid var(--border-color); padding: 0 11px; border-radius: 99px;">
            <span style="font-size: 16px;">${currentUser.avatar || '🧒'}</span>
            <span style="font-size: 12.5px; font-weight: 700; color: var(--text-main); white-space: nowrap;">${escapeHtml(currentUser.name)}</span>
          </div>
          <button class="btn-theme-pill" style="height: 34px; padding: 0 10px;" onclick="openThemeModal()" title="Change Color Theme">
            🎨 <span class="theme-btn-text">Theme</span>
          </button>
          <button class="btn-theme-pill" style="height: 34px; padding: 0 10px;" onclick="openChildHelpModal()" title="How Kids Study Tracker Works">
            ❓ <span class="theme-btn-text">Help</span>
          </button>
          <button class="btn btn-outline-primary" onclick="handleSignOut()" style="height: 34px; padding: 0 12px; font-size: 12px; font-weight: 700; border-radius: 99px; display: inline-flex; align-items: center; gap: 4px;" title="Exit to Login">
            🚪 Exit
          </button>
        </div>
      </div>

      <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--border-color);">
        <div class="child-topbar-date" style="display: inline-flex; align-items: center; gap: 5px; background: var(--bg-surface-alt); border: 1px solid var(--border-color); padding: 4px 11px; border-radius: 99px; font-size: 11.5px; font-weight: 700; color: var(--text-muted);" title="Today's Date">
          <span>📅</span>
          <span>${getTodayFormattedLong()}</span>
        </div>

        ${classroomEnabled && typeof openJoinClassroomModal === 'function' ? `
          <button type="button" onclick="openJoinClassroomModal()" title="Join a Classroom with Code" style="height: 34px; padding: 0 14px; border-radius: 99px; background: #ecfdf5; color: #059669; border: 1.5px solid #34d399; font-size: 12px; font-weight: 800; cursor: pointer; font-family: inherit; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; flex-shrink: 0;">
            <span>🏫</span>
            <span>Join Class</span>
          </button>
        ` : ''}
      </div>
    </header>
  `;
}

function renderChildView(container) {
  const currentUser = store.getCurrentUser();
  const currentFamily = store.getCurrentFamily();
  const taskData = getChildWeeklyTaskData(currentUser.id);
  const { currentWeek, carriedOverTasks, activeTasks, completedThisWeekTasks, dashboardAllTasks, submittedTasks } = taskData;

  let displayedTasks = activeTasks;
  if (childTaskViewMode === 'completed') {
    displayedTasks = completedThisWeekTasks;
  } else if (childTaskViewMode === 'all') {
    displayedTasks = dashboardAllTasks;
  } else if (typeof getTaskPriorityWeight === 'function') {
    displayedTasks = [...displayedTasks].sort((a, b) => getTaskPriorityWeight(a.priority) - getTaskPriorityWeight(b.priority));
  }

  // Classroom Ecosystem (Zero-Clutter: Only active if child is enrolled in >= 1 classroom)
  const classroomEnabled = typeof isClassroomFeatureEnabled === 'function' && isClassroomFeatureEnabled();
  const enrolledClassrooms = (classroomEnabled && typeof store.getStudentClassrooms === 'function')
    ? store.getStudentClassrooms(currentUser.id, 'active')
    : [];
  const hasJoinedClassroom = enrolledClassrooms.length > 0;
  const classroomNotices = hasJoinedClassroom && typeof store.getClassroomNotices === 'function'
    ? enrolledClassrooms.flatMap(c => store.getClassroomNotices(c.id).map(n => ({ ...n, classroomName: c.name })))
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    : [];

  if (hasJoinedClassroom) {
    if (childTaskSourceFilter === 'home') {
      displayedTasks = displayedTasks.filter(t => !t.source || t.source === 'home');
    } else if (childTaskSourceFilter === 'tuition') {
      displayedTasks = displayedTasks.filter(t => t.source === 'classroom');
      if (childTaskClassroomFilter && childTaskClassroomFilter !== 'all') {
        displayedTasks = displayedTasks.filter(t => t.classroomId === childTaskClassroomFilter);
      }
    }
  } else {
    childTaskSourceFilter = 'all';
    childTaskClassroomFilter = 'all';
  }

  const html = `
    <div style="max-width: 780px; margin: 0 auto; padding: 20px 16px;">
      ${renderChildHeader(currentUser, currentFamily, classroomEnabled)}

      <!-- Main Navigation Tabs (My Dashboard vs All Tasks) -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; background: var(--bg-surface); padding: 4px; border-radius: var(--radius-md); border: 1px solid var(--border-color); gap: 6px;">
        <button type="button" class="child-nav-tab ${childActiveTab === 'hub' ? 'active' : ''}" onclick="setChildActiveTab('hub')">
          <span>📊 My Dashboard</span>
        </button>
        <button type="button" class="child-nav-tab ${childActiveTab === 'tasks' ? 'active' : ''}" onclick="setChildActiveTab('tasks')">
          <span>📋 All Tasks</span>
          ${activeTasks.length > 0 ? `<span class="child-nav-badge">${activeTasks.length}</span>` : `<span class="child-nav-badge-muted">${dashboardAllTasks.length}</span>`}
        </button>
      </div>

      ${childActiveTab === 'hub' ? renderChildWidgetsPage({
        currentUser,
        taskData,
        enrolledClassrooms,
        hasJoinedClassroom,
        classroomNotices
      }) : renderChildTasksPage({
        currentWeek,
        activeTasks,
        completedThisWeekTasks,
        dashboardAllTasks,
        submittedTasks,
        carriedOverTasks,
        hasJoinedClassroom,
        displayedTasks
      })}
    </div>
  `;

  container.innerHTML = html;
}
