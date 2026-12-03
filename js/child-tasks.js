/**
 * Kids Study Tracker - Child Tasks Page Module
 * - Active / Completed / All Task View Switcher
 * - Home / Classroom Source Filters
 * - Task Submission & Approval Toast/Confetti
 */

var childTaskViewMode = 'active'; // 'active' | 'completed' | 'all'

function setChildTaskViewMode(mode) {
  childTaskViewMode = mode;
  renderApp();
}

function handleChildSubmitTask(taskId) {
  const updated = store.submitTaskForApproval(taskId);
  if (updated) {
    try {
      triggerConfetti();
    } catch (e) {}
    showToast('Submitted for Parent Approval! 📬 Points will credit once approved.', 'success');
    renderApp();
  }
}

function renderChildTasksPage({
  currentWeek,
  activeTasks,
  completedThisWeekTasks,
  dashboardAllTasks,
  submittedTasks,
  carriedOverTasks,
  hasJoinedClassroom,
  displayedTasks
}) {
  return `
    <!-- Navigation Bar to return to Dashboard -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
      <button type="button" class="btn btn-outline-primary" onclick="setChildActiveTab('hub')" style="padding: 6px 14px; font-size: 12.5px; font-weight: 700;">
        ⬅️ Back to Dashboard
      </button>
      <span style="font-size: 13px; font-weight: 700; color: var(--text-muted);">
        Week: ${currentWeek.displayLabel}
      </span>
    </div>

    <!-- 3 Clean Clutter-Free View Switcher Pills for Student -->
    <div class="view-mode-bar">
      <button class="view-mode-pill ${childTaskViewMode === 'active' ? 'active' : ''}" onclick="setChildTaskViewMode('active')">
        ⚡ Active &amp; Pending (${activeTasks.length})
      </button>
      <button class="view-mode-pill ${childTaskViewMode === 'completed' ? 'active' : ''}" onclick="setChildTaskViewMode('completed')">
        ✅ This Week's Completed (${completedThisWeekTasks.length})
      </button>
      <button class="view-mode-pill ${childTaskViewMode === 'all' ? 'active' : ''}" onclick="setChildTaskViewMode('all')">
        📋 All Tasks (${dashboardAllTasks.length})
      </button>
    </div>

    ${hasJoinedClassroom ? `
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:var(--bg-surface-alt);padding:4px;border-radius:12px;border:1px solid var(--border-color);margin-bottom:12px;">
        <button type="button" onclick="setChildTaskSourceFilter('all')" class="btn ${childTaskSourceFilter === 'all' ? 'btn-primary' : 'btn-secondary'}" style="font-size:12px;padding:6px 8px;">
          📋 All
        </button>
        <button type="button" onclick="setChildTaskSourceFilter('home')" class="btn ${childTaskSourceFilter === 'home' ? 'btn-primary' : 'btn-secondary'}" style="font-size:12px;padding:6px 8px;">
          🏡 Home
        </button>
        <button type="button" onclick="setChildTaskSourceFilter('tuition')" class="btn ${childTaskSourceFilter === 'tuition' ? 'btn-primary' : 'btn-secondary'}" style="font-size:12px;padding:6px 8px;">
          🏫 Classroom
        </button>
      </div>
      ${childTaskSourceFilter === 'tuition' && childTaskClassroomFilter !== 'all' ? (() => {
        const clsObj = (typeof store.getClassroomById === 'function') ? store.getClassroomById(childTaskClassroomFilter) : null;
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:7px 12px;margin-bottom:12px;font-size:12px;font-weight:700;color:#065f46;">
            <span>🏫 Showing tasks from: <strong>${escapeHtml(clsObj ? clsObj.name : 'Selected Classroom')}</strong></span>
            <button type="button" onclick="childTaskClassroomFilter='all';renderApp();" style="background:#ffffff;color:#059669;border:1px solid #a7f3d0;border-radius:99px;padding:3px 9px;font-size:11px;font-weight:800;cursor:pointer;font-family:inherit;">✕ Show All Classrooms</button>
          </div>
        `;
      })() : ''}
    ` : ''}

    ${childTaskViewMode === 'active' && submittedTasks.length > 0 ? `
      <div style="background: #faf5ff; border: 1px dashed #d8b4fe; border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 12px; font-size: 13px; color: #6b21a8; display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 18px;">🔔</span>
        <div>
          <strong>${submittedTasks.length} task(s) submitted</strong> and waiting for your parent to approve. Points will be awarded upon approval!
        </div>
      </div>
    ` : ''}

    ${childTaskViewMode === 'active' && carriedOverTasks.length > 0 ? `
      <div style="background: var(--danger-light); border: 1px solid #fecaca; border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 12px; font-size: 13px; color: #991b1b; display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 18px;">⚠️</span>
        <div>
          <strong>${carriedOverTasks.length} unfinished task(s)</strong> carried over from previous week. Let's finish them!
        </div>
      </div>
    ` : ''}

    ${displayedTasks.length === 0 ? `
      <div class="empty-state" style="padding: 28px;">
        <div class="empty-state-icon">
          ${childTaskViewMode === 'completed' ? '🌟' : '🎉'}
        </div>
        <div class="empty-state-title">
          ${childTaskViewMode === 'completed' ? 'No completed tasks yet this week' : (childTaskViewMode === 'active' ? 'Awesome! No pending tasks right now' : 'No tasks assigned for this week')}
        </div>
        <p style="font-size: 14px; color: var(--text-muted);">
          ${childTaskViewMode === 'completed' ? 'Complete your study tasks and ask your parent to approve them!' : 'Check back when your parent assigns new tasks.'}
        </p>
      </div>
    ` : displayedTasks.map(t => {
      const cardHtml = renderTaskCard(t, false);
      if (t.source === 'classroom') {
        return renderClassroomTaskWrapper(t, cardHtml, '📎 Open Worksheet ↗');
      }
      return cardHtml;
    }).join('')}
  `;
}
