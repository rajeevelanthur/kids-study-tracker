/**
 * Kids Study Tracker - Parent Dashboard Engine
 * - Classic Sidebar Navigation Layout (Daily Tasks, Assign Task, Detailed Reports, Weekend Prize, Curriculum & Settings)
 * - Task Creation & Editing Modals
 * - Child Profile Management Modals
 * - Kerala Syllabus Curriculum Manager (Standards 1-10)
 * - Task Categories Manager with Point Customization
 * - Parent Approval & Revision Request Workflow
 * - Deep Study Reports with Date Filters & CSV Export
 */

function getPageHeading(tab) {
  switch (tab) {
    case 'dashboard': return 'Executive Dashboard';
    case 'tasks': return 'Daily Tasks';
    case 'add': return 'Assign New Task';
    case 'report': return 'Detailed Reports';
    case 'reward': return 'Weekend Prize & Goals';
    case 'settings': return 'Curriculum & Categories';
    case 'help': return 'Help & User Guide';
    case 'support': return 'Contact Support';
    default: return 'Executive Dashboard';
  }
}

function toggleMobileSidebar(open) {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (!sidebar) return;
  if (typeof open === 'boolean') {
    if (open) {
      sidebar.classList.add('open');
      if (backdrop) backdrop.classList.add('open');
    } else {
      sidebar.classList.remove('open');
      if (backdrop) backdrop.classList.remove('open');
    }
  } else {
    sidebar.classList.toggle('open');
    if (backdrop) backdrop.classList.toggle('open');
  }
}

function renderParentView(container) {
  const currentUser = store.getCurrentUser();
  const currentFamily = store.getCurrentFamily();
  const children = store.getChildren();
  let currentChild = children.find(c => c.id === activeChildId) || (children.length > 0 ? children[0] : null);
  if (currentChild) {
    activeChildId = currentChild.id;
  } else {
    activeChildId = null;
  }

  let tabContent = '';
  if (activeTab === 'dashboard') {
    tabContent = renderParentDashboardTab(currentChild);
  } else if (activeTab === 'tasks') {
    tabContent = renderParentTasksTab(currentChild);
  } else if (activeTab === 'add') {
    tabContent = renderParentAddTaskTab(currentChild);
  } else if (activeTab === 'report') {
    tabContent = renderParentDetailedReportsTab(currentChild);
  } else if (activeTab === 'reward') {
    tabContent = renderParentRewardsTab(currentChild);
  } else if (activeTab === 'settings') {
    tabContent = renderParentSettingsTab();
  } else if (activeTab === 'help') {
    tabContent = renderParentHelpTab();
  } else if (activeTab === 'support') {
    tabContent = renderParentSupportTab();
  }

  container.innerHTML = `
    <div class="dashboard-layout">
      <!-- Mobile Backdrop -->
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="toggleMobileSidebar(false)"></div>

      <!-- Left Sidebar Navigation -->
      <aside class="sidebar" id="sidebar">
        <div class="sidebar-header">
          <span class="sidebar-logo-icon">🎓</span>
          <div>
            <div class="sidebar-brand-name">Kids Study Tracker</div>
            <div class="sidebar-brand-sub">Kerala &amp; CBSE</div>
          </div>
        </div>

        <nav class="sidebar-nav">
          <div class="sidebar-section-title">Overview &amp; Tracking</div>
          
          <button class="nav-item ${activeTab === 'dashboard' ? 'active' : ''}" onclick="switchTab('dashboard')">
            <span class="nav-item-icon">📊</span>
            <span>Executive Dashboard</span>
          </button>

          <button class="nav-item ${activeTab === 'tasks' ? 'active' : ''}" onclick="switchTab('tasks')">
            <span class="nav-item-icon">📋</span>
            <span>Daily Tasks</span>
          </button>

          <button class="nav-item ${activeTab === 'add' ? 'active' : ''}" onclick="switchTab('add')">
            <span class="nav-item-icon">➕</span>
            <span>Assign Task</span>
          </button>

          <button class="nav-item ${activeTab === 'report' ? 'active' : ''}" onclick="switchTab('report')">
            <span class="nav-item-icon">📊</span>
            <span>Detailed Reports</span>
          </button>

          <button class="nav-item ${activeTab === 'reward' ? 'active' : ''}" onclick="switchTab('reward')">
            <span class="nav-item-icon">🏆</span>
            <span>Weekend Prize</span>
          </button>

          <div class="sidebar-section-title" style="margin-top: 14px;">Curriculum &amp; Settings</div>
          
          <button class="nav-item ${activeTab === 'settings' ? 'active' : ''}" onclick="switchTab('settings')">
            <span class="nav-item-icon">⚙️</span>
            <span>Curriculum &amp; Categories</span>
          </button>

          ${(() => {
            const cfg = (typeof MasterDataLoader !== 'undefined') ? MasterDataLoader.getClassroomConfig() : null;
            const showHub = cfg && cfg.featureFlags && cfg.featureFlags.showTeacherHubInParentSidebar === true;
            return (showHub && typeof isClassroomFeatureEnabled === 'function' && isClassroomFeatureEnabled()) ? `
          <button class="nav-item" onclick="isTeacherMode=true; toggleMobileSidebar(false); renderApp();">
            <span class="nav-item-icon">🏫</span>
            <span>Teacher Hub</span>
          </button>
          ` : '';
          })()}

          <div class="sidebar-section-title" style="margin-top: 14px;">Documentation &amp; Support</div>
          
          <button class="nav-item ${activeTab === 'help' ? 'active' : ''}" onclick="switchTab('help')">
            <span class="nav-item-icon">❓</span>
            <span>Help &amp; User Guide</span>
          </button>

          <button class="nav-item ${activeTab === 'support' ? 'active' : ''}" onclick="switchTab('support')">
            <span class="nav-item-icon">🎧</span>
            <span>Contact Support</span>
          </button>
        </nav>

        <!-- Sidebar Footer -->
        <div class="sidebar-footer">
          <div class="sidebar-user-info">
            <span class="sidebar-avatar">${currentUser ? (currentUser.avatar || '👨‍👩‍👧') : '👤'}</span>
            <div>
              <div class="sidebar-user-name">${currentUser ? escapeHtml(currentUser.name) : 'Parent'}</div>
              <div class="sidebar-user-role">${currentFamily ? escapeHtml(currentFamily.name) : 'Parent Admin'}</div>
            </div>
          </div>
          <button class="btn-sidebar-signout" onclick="handleSignOut()" title="Log out or switch user">
            🚪 Exit
          </button>
        </div>
      </aside>

      <!-- Main Wrapper -->
      <div class="main-wrapper">
        <!-- Topbar -->
        <header class="topbar">
          <div class="topbar-upper">
            <div class="topbar-left">
              <button class="mobile-menu-btn" onclick="toggleMobileSidebar(true)" title="Open Menu">
                ☰
              </button>
              <div class="topbar-heading-group">
                <h2 class="page-heading">${getPageHeading(activeTab)}</h2>
                ${currentFamily ? `
                  <div class="topbar-meta-row">
                    <span class="topbar-parent-greeting">👋 Hi, ${escapeHtml(currentUser ? currentUser.name : 'Parent')}!</span>
                    <span class="topbar-family-name">🏡 ${escapeHtml(currentFamily.name)}</span>
                    <span class="family-code-badge">${currentFamily.code}</span>
                    <span class="topbar-date-badge" title="Today's Date">
                      📅 ${getTodayFormattedLong()}
                    </span>
                    ${typeof CURRENT_ENV_CONFIG !== 'undefined' ? `
                      <span class="topbar-env-badge" style="color: ${CURRENT_ENV_CONFIG.color}; background: ${CURRENT_ENV_CONFIG.bgColor}; border: 1px solid ${CURRENT_ENV_CONFIG.borderColor};" title="Connected to ${CURRENT_ENV_CONFIG.projectId}">
                        ${CURRENT_ENV_CONFIG.badge}
                      </span>
                    ` : `
                      <span class="topbar-env-badge">☁️ Cloud Synced</span>
                    `}
                  </div>
                ` : ''}
              </div>
            </div>

            <div class="topbar-upper-actions">
              <button class="btn-theme-pill" onclick="openThemeModal()" title="Switch Color Theme">
                🎨 <span class="theme-btn-text">Theme</span>
              </button>

              <button class="btn-theme-pill ${activeTab === 'help' ? 'active' : ''}" onclick="switchTab('help')" title="Help &amp; User Guide">
                ❓ <span class="theme-btn-text">Help</span>
              </button>

              <button class="btn-theme-pill ${activeTab === 'support' ? 'active' : ''}" onclick="switchTab('support')" title="Contact Support">
                🎧 <span class="theme-btn-text">Support</span>
              </button>
            </div>
          </div>

          <!-- Student Profile Switcher Header (Option 1: Modern Bottom Sheet Trigger) -->
          <div class="topbar-child-switcher-container">
            ${currentChild ? `
              <button type="button" class="btn-child-switcher-pill" onclick="openChildSwitcherSheet()" title="Switch student profile">
                <div class="child-switcher-pill-left">
                  <span class="child-switcher-pill-avatar">${currentChild.avatar || '🧒'}</span>
                  <div class="child-switcher-pill-info">
                    <div class="child-switcher-pill-name">
                      <span>${escapeHtml(currentChild.name)}</span>
                      <span class="child-switcher-pill-grade">(${getGradeLabel(currentChild.grade)})</span>
                      <span class="child-switcher-pill-dot" title="Active"></span>
                    </div>
                    <div class="child-switcher-pill-sub">${children.length > 1 ? `Switch between ${children.length} children` : 'Active Student Profile'}</div>
                  </div>
                </div>
                <span class="child-switcher-pill-arrow">Switch ▾</span>
              </button>
            ` : `
              <div class="child-switcher-none-msg">No student profiles yet</div>
            `}

            <button type="button" class="btn-add-child-header" onclick="openAddChildModal()" title="Add a student profile">
              <span>➕</span> <span>Add Child</span>
            </button>
          </div>
        </header>

        <!-- Main Content Area -->
        <main class="dashboard-content">
          ${currentChild && activeTab !== 'settings' && activeTab !== 'help' ? `
            <div class="child-overview-banner">
              <div class="child-overview-left">
                <div class="child-avatar-big">${currentChild.avatar || '🧒'}</div>
                <div class="child-overview-info">
                  <div class="child-overview-name-row">
                    <div class="child-overview-name">${escapeHtml(currentChild.name)}</div>
                    <button type="button" class="btn-inline-edit" onclick="openEditChildModal('${currentChild.id}')" title="Edit ${escapeHtml(currentChild.name)}'s name, standard, PIN, avatar">
                      ✏️ Edit
                    </button>
                  </div>
                  <div class="child-overview-meta">${getGradeLabel(currentChild.grade)} • ${currentChild.syllabus && currentChild.syllabus.includes('CBSE') ? '🏛️ CBSE' : '🌴 Kerala State Syllabus'}</div>
                </div>
              </div>
              <div class="child-overview-actions">
                <button class="btn btn-primary btn-assign-task" onclick="switchTab('add')">
                  ➕ Assign Task
                </button>
              </div>
            </div>
          ` : ''}

          ${tabContent}
        </main>
      </div>
    </div>
  `;
}

// =========================================================
// EXECUTIVE PARENT DASHBOARD TAB (Analytics & Health Center)
// =========================================================
var parentTaskSourceFilter = 'all'; // 'all' | 'home' | 'tuition'
var parentTaskClassroomFilter = 'all'; // 'all' | classroomId
var parentOverviewSubjectSourceFilter = 'all'; // 'all' | 'home' | 'classroom'
var parentOverviewNoticeClassroomFilter = 'all'; // 'all' | classroomId
var parentDetailedReportSubTab = 'tasks'; // 'tasks' | 'teacher_cards'
var parentReportCardSearch = '';

function getStudentAllClassroomNotices(childId) {
  if (typeof isClassroomFeatureEnabled !== 'function' || !isClassroomFeatureEnabled()) {
    return { enrolledClassrooms: [], allNotices: [] };
  }
  const enrolledClassrooms = (typeof store.getStudentClassrooms === 'function')
    ? store.getStudentClassrooms(childId, 'active')
    : [];
  const allNotices = [];
  enrolledClassrooms.forEach(cls => {
    const clsNotices = (typeof store.getClassroomNotices === 'function')
      ? store.getClassroomNotices(cls.id)
      : [];
    clsNotices.forEach(n => {
      allNotices.push({
        ...n,
        classroomId: cls.id,
        classroomName: cls.name,
        institutionName: cls.institution || cls.teacherName || ''
      });
    });
  });
  allNotices.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  return { enrolledClassrooms, allNotices };
}

function renderClassroomNoticeItemCard(n, isLatest) {
  const dateLabel = n.createdAt ? new Date(n.createdAt).toLocaleString() : 'Recently';
  const msgHtml = typeof linkifyNoticeText === 'function' ? linkifyNoticeText(n.message) : escapeHtml(n.message);
  return `
    <div style="background:${isLatest ? '#fffbeb' : 'var(--bg-surface-alt)'};border:${isLatest ? '1.5px solid #f59e0b' : '1px solid var(--border-color)'};border-radius:12px;padding:11px 13px;display:flex;flex-direction:column;gap:7px;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span style="font-size:10.5px;font-weight:800;background:#059669;color:#fff;padding:2px 8px;border-radius:99px;">🏫 ${escapeHtml(n.classroomName || 'Classroom')}</span>
          ${isLatest ? `<span style="font-size:10px;font-weight:900;background:#f59e0b;color:#fff;padding:2px 7px;border-radius:99px;">🆕 LATEST</span>` : ''}
        </div>
        <span style="font-size:11px;font-weight:700;color:${isLatest ? '#92400e' : 'var(--text-muted)'};">📅 ${escapeHtml(dateLabel)}</span>
      </div>
      <div style="font-size:13px;font-weight:600;color:var(--text-main);line-height:1.45;">
        ${msgHtml}
      </div>
      ${n.attachmentUrl ? `
        <div>
          <a href="${escapeHtml(n.attachmentUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:99px;background:#ffffff;border:1px solid #a7f3d0;color:#059669;font-size:11.5px;font-weight:700;text-decoration:none;">
            📎 Open Study Material ↗
          </a>
        </div>
      ` : ''}
    </div>
  `;
}

function openParentAllNoticesModal(childId) {
  const child = store.getUserById(childId) || { name: 'Student' };
  const { allNotices } = getStudentAllClassroomNotices(childId);
  const filtered = parentOverviewNoticeClassroomFilter === 'all'
    ? allNotices
    : allNotices.filter(n => n.classroomId === parentOverviewNoticeClassroomFilter);

  const existing = document.getElementById('parent-all-notices-modal');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'parent-all-notices-modal';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.58);backdrop-filter:blur(3px);z-index:10040;display:flex;align-items:center;justify-content:center;padding:14px;';
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
  overlay.innerHTML = `
    <div class="card" style="width:100%;max-width:540px;max-height:85vh;padding:0;border-radius:16px;background:var(--bg-surface);box-shadow:0 24px 48px rgba(15,23,42,0.26);border:1px solid var(--border-color);display:flex;flex-direction:column;overflow:hidden;" onclick="event.stopPropagation()">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid var(--border-color);">
        <div>
          <h3 style="margin:0;font-size:16px;font-weight:800;color:var(--text-main);">📢 Classroom Notices (${filtered.length})</h3>
          <div style="font-size:11.5px;color:var(--text-muted);font-weight:600;">Updates &amp; study materials for ${escapeHtml(child.name)}</div>
        </div>
        <button type="button" onclick="document.getElementById('parent-all-notices-modal').remove()" style="width:30px;height:30px;border-radius:50%;border:1px solid var(--border-color);background:var(--bg-surface-alt);color:var(--text-muted);font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;">✕</button>
      </div>
      <div style="padding:14px 18px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;">
        ${filtered.length === 0 ? `<div style="font-size:13px;color:var(--text-muted);text-align:center;padding:20px;">No notices found.</div>` : filtered.map((n, i) => renderClassroomNoticeItemCard(n, i === 0)).join('')}
      </div>
      <div style="display:flex;justify-content:flex-end;padding:10px 18px;background:var(--bg-surface-alt);border-top:1px solid var(--border-color);">
        <button type="button" onclick="document.getElementById('parent-all-notices-modal').remove()" class="btn btn-primary" style="height:34px;padding:0 16px;font-size:12.5px;font-weight:700;">Close</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
}

function renderParentClassroomNoticesWidget(child) {
  const { enrolledClassrooms, allNotices } = getStudentAllClassroomNotices(child.id);
  if (enrolledClassrooms.length === 0 || allNotices.length === 0) return '';

  if (parentOverviewNoticeClassroomFilter !== 'all' && !enrolledClassrooms.some(c => c.id === parentOverviewNoticeClassroomFilter)) {
    parentOverviewNoticeClassroomFilter = 'all';
  }
  const filteredNotices = parentOverviewNoticeClassroomFilter === 'all'
    ? allNotices
    : allNotices.filter(n => n.classroomId === parentOverviewNoticeClassroomFilter);
  const visibleNotices = filteredNotices.slice(0, 1);

  return `
    <div class="card" style="padding:16px 18px;margin-bottom:16px;border-left:4px solid #059669;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="font-size:15px;font-weight:800;color:var(--text-main);">📢 Classroom Notices (${filteredNotices.length})</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          ${enrolledClassrooms.length > 1 ? `
            <select onchange="parentOverviewNoticeClassroomFilter=this.value;renderApp();" title="Filter by Classroom" style="height:32px;min-height:32px;box-sizing:border-box;padding:0 10px;line-height:30px;border:1px solid var(--border-color);border-radius:99px;font-size:11.5px;font-weight:700;font-family:inherit;background:var(--bg-surface-alt);color:var(--text-main);cursor:pointer;">
              <option value="all" ${parentOverviewNoticeClassroomFilter === 'all' ? 'selected' : ''}>🏫 All Classrooms (${enrolledClassrooms.length})</option>
              ${enrolledClassrooms.map(c => `<option value="${escapeHtml(c.id)}" ${parentOverviewNoticeClassroomFilter === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
            </select>
          ` : ''}
          ${filteredNotices.length > 1 ? `
            <button type="button" onclick="openParentAllNoticesModal('${escapeHtml(child.id)}')" class="btn btn-secondary" style="height:32px;padding:0 11px;font-size:11.5px;font-weight:700;border-radius:99px;">
              View All (${filteredNotices.length})
            </button>
          ` : ''}
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${visibleNotices.map((n, i) => renderClassroomNoticeItemCard(n, i === 0)).join('')}
      </div>
    </div>
  `;
}

function renderParentTeacherReportCard(r, isLatest = false) {
  const dateLabel = r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '';
  return `
    <div class="parent-teacher-report-card-item" data-search="${escapeHtml(`${r.classroomName || ''} ${r.teacherName || ''} ${r.periodLabel || ''} ${r.remarks || ''}`)}" style="background:${isLatest ? '#eef2ff' : 'var(--bg-surface-alt)'};border:${isLatest ? '1.5px solid #818cf8' : '1px solid var(--border-color)'};border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span style="font-size:13.5px;font-weight:800;color:var(--text-main);">🏫 ${escapeHtml(r.classroomName || 'Classroom')} • ${escapeHtml(r.periodLabel)}</span>
            ${isLatest ? `<span style="font-size:10px;font-weight:900;background:#4f46e5;color:#fff;padding:2px 7px;border-radius:99px;white-space:nowrap;">🆕 LATEST</span>` : ''}
          </div>
          <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">
            Teacher: ${escapeHtml(r.teacherName)} • Completed: ${r.stats && r.stats.completedTasks !== undefined ? `${r.stats.completedTasks}/${r.stats.totalTasks} (${r.stats.completionPct}%)` : 'N/A'} • ⭐ ${r.stats && r.stats.earnedPoints ? r.stats.earnedPoints : 0} pts${dateLabel ? ` • 📅 ${escapeHtml(dateLabel)}` : ''}
          </div>
        </div>
        ${r.acknowledgedByParent ? `
          <span style="font-size:11.5px;font-weight:800;color:#059669;background:#ecfdf5;border:1px solid #a7f3d0;padding:5px 10px;border-radius:8px;white-space:nowrap;flex-shrink:0;">
            ✅ Acknowledged
          </span>
        ` : `
          <button onclick="handleAcknowledgeTeacherReport('${escapeHtml(r.id)}')" class="btn btn-primary" style="font-size:12px;padding:6px 12px;white-space:nowrap;flex-shrink:0;">
            ✍️ Acknowledge Report
          </button>
        `}
      </div>
      <div style="font-size:12.5px;color:var(--text-main);font-style:italic;background:var(--bg-surface);padding:8px 10px;border-radius:8px;border:1px solid var(--border-color);">
        "${escapeHtml(r.remarks)}"
      </div>
    </div>
  `;
}

function filterParentTeacherCardsList(query) {
  parentReportCardSearch = query || '';
  const q = parentReportCardSearch.trim().toLowerCase();
  let visibleCount = 0;
  document.querySelectorAll('.parent-teacher-report-card-item').forEach(card => {
    const haystack = (card.dataset.search || '').toLowerCase();
    const show = !q || haystack.includes(q);
    card.style.display = show ? 'flex' : 'none';
    if (show) visibleCount++;
  });
  const emptyEl = document.getElementById('parent-teacher-cards-empty');
  if (emptyEl) {
    emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
  }
}

function setParentTaskSourceFilter(src) {
  parentTaskSourceFilter = src;
  parentTaskClassroomFilter = 'all';
  renderApp();
}

function openParentClassroomTasks(classroomId = 'all') {
  parentTaskSourceFilter = 'tuition';
  parentTaskClassroomFilter = classroomId || 'all';
  taskViewMode = 'active';
  switchTab('tasks');
}

function openParentEnrolledClassroomsModal(childId) {
  if (typeof isClassroomFeatureEnabled !== 'function' || !isClassroomFeatureEnabled()) return;
  const child = store.getUserById(childId) || { name: 'Student' };
  const enrolledClassrooms = (typeof store.getStudentClassrooms === 'function')
    ? store.getStudentClassrooms(childId, 'active')
    : [];
  const taskData = getChildWeeklyTaskData(childId);
  const activeClsTasks = (taskData.activeTasks || []).filter(t => t.source === 'classroom');

  const items = enrolledClassrooms.map(cls => {
    const dueCount = activeClsTasks.filter(t => t.classroomId === cls.id).length;
    return { cls, dueCount };
  }).sort((a, b) => b.dueCount - a.dueCount);

  const existing = document.getElementById('parent-enrolled-classrooms-modal');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'parent-enrolled-classrooms-modal';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.58);backdrop-filter:blur(3px);z-index:10045;display:flex;align-items:center;justify-content:center;padding:14px;';
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
  overlay.innerHTML = `
    <div class="card" style="width:100%;max-width:480px;max-height:85vh;padding:0;border-radius:16px;background:var(--bg-surface);box-shadow:0 24px 48px rgba(15,23,42,0.26);border:1px solid var(--border-color);display:flex;flex-direction:column;overflow:hidden;" onclick="event.stopPropagation()">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid var(--border-color);">
        <div>
          <h3 style="margin:0;font-size:16px;font-weight:800;color:var(--text-main);">🏫 Enrolled Classrooms (${items.length})</h3>
          <div style="font-size:11.5px;color:var(--text-muted);font-weight:600;">Click a classroom to view its active tasks for ${escapeHtml(child.name)}</div>
        </div>
        <button type="button" onclick="document.getElementById('parent-enrolled-classrooms-modal').remove()" style="width:30px;height:30px;border-radius:50%;border:1px solid var(--border-color);background:var(--bg-surface-alt);color:var(--text-muted);font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;">✕</button>
      </div>
      <div style="padding:14px 18px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">
        ${items.map(({ cls, dueCount }) => `
          <button type="button" onclick="document.getElementById('parent-enrolled-classrooms-modal').remove(); openParentClassroomTasks('${escapeHtml(cls.id)}');" style="width:100%;text-align:left;padding:11px 13px;border-radius:12px;border:1px solid #a7f3d0;background:#ecfdf5;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;font-family:inherit;">
            <div style="min-width:0;flex:1;">
              <div style="font-size:13.5px;font-weight:800;color:#065f46;">🏫 ${escapeHtml(cls.name)}</div>
              <div style="font-size:11.5px;color:#047857;margin-top:2px;">${escapeHtml(cls.institution || cls.teacherName || 'Classroom')} • ${escapeHtml(cls.code)}</div>
            </div>
            <span style="font-size:11.5px;font-weight:800;padding:4px 10px;border-radius:99px;background:#ffffff;color:${dueCount > 0 ? '#059669' : '#64748b'};border:1px solid #a7f3d0;white-space:nowrap;flex-shrink:0;">
              ${dueCount > 0 ? `📝 ${dueCount} active` : '✓ 0 due'} ➔
            </span>
          </button>
        `).join('')}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 18px;background:var(--bg-surface-alt);border-top:1px solid var(--border-color);">
        <button type="button" onclick="document.getElementById('parent-enrolled-classrooms-modal').remove(); openParentClassroomTasks('all');" class="btn btn-secondary" style="height:34px;padding:0 12px;font-size:12px;font-weight:700;">All Classroom Tasks (${activeClsTasks.length})</button>
        <button type="button" onclick="document.getElementById('parent-enrolled-classrooms-modal').remove()" class="btn btn-primary" style="height:34px;padding:0 16px;font-size:12.5px;font-weight:700;">Close</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
}

function renderParentEnrolledClassroomsStrip(child, activeTasks) {
  if (typeof isClassroomFeatureEnabled !== 'function' || !isClassroomFeatureEnabled()) return '';
  const enrolledClassrooms = (typeof store.getStudentClassrooms === 'function')
    ? store.getStudentClassrooms(child.id, 'active')
    : [];
  if (enrolledClassrooms.length === 0) return '';

  const activeClsTasks = (activeTasks || []).filter(t => t.source === 'classroom');
  const totalActiveCount = activeClsTasks.length;
  const enriched = enrolledClassrooms.map(cls => ({
    cls,
    dueCount: activeClsTasks.filter(t => t.classroomId === cls.id).length
  })).sort((a, b) => b.dueCount - a.dueCount);

  const maxVisiblePills = 2;
  const visiblePills = enriched.slice(0, maxVisiblePills);
  const extraCount = enriched.length - visiblePills.length;

  return `
    <div class="card" style="padding:10px 14px;margin-bottom:16px;border-radius:12px;background:linear-gradient(90deg,#ecfdf5 0%,#f0fdfa 100%);border:1px solid #a7f3d0;border-left:4px solid #059669;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0;">
        <button type="button" onclick="openParentEnrolledClassroomsModal('${escapeHtml(child.id)}')" style="background:#059669;color:#ffffff;border:none;border-radius:99px;padding:4px 10px;font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;">
          🏫 ${enrolledClassrooms.length} Classroom${enrolledClassrooms.length === 1 ? '' : 's'} Enrolled
        </button>
        ${visiblePills.map(({ cls, dueCount }) => `
          <button type="button" onclick="openParentClassroomTasks('${escapeHtml(cls.id)}')" title="View tasks from ${escapeHtml(cls.name)}" style="background:#ffffff;color:#065f46;border:1px solid #a7f3d0;border-radius:99px;padding:4px 10px;font-size:11.5px;font-weight:700;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;">
            <span>${escapeHtml(cls.name)}</span>
            <span style="font-size:10.5px;font-weight:800;color:${dueCount > 0 ? '#059669' : '#64748b'};">• ${dueCount} due</span>
          </button>
        `).join('')}
        ${extraCount > 0 ? `
          <button type="button" onclick="openParentEnrolledClassroomsModal('${escapeHtml(child.id)}')" style="background:#ffffff;color:#047857;border:1px dashed #34d399;border-radius:99px;padding:4px 10px;font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;white-space:nowrap;">
            +${extraCount} more ▾
          </button>
        ` : ''}
      </div>
      <button type="button" onclick="openParentClassroomTasks('all')" style="background:#ffffff;color:#059669;border:1px solid #a7f3d0;border-radius:99px;padding:5px 12px;font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;flex-shrink:0;">
        📝 ${totalActiveCount} Active Task${totalActiveCount === 1 ? '' : 's'} ➔
      </button>
    </div>
  `;
}

function handleAcknowledgeTeacherReport(reportId) {
  const user = store.getCurrentUser();
  if (typeof store.acknowledgeProgressReport === 'function') {
    store.acknowledgeProgressReport(reportId, user ? user.name : 'Parent');
    showToast('Progress Report acknowledged! Teacher has been notified.', 'success');
    renderApp();
  }
}

function renderParentDashboardTab(child) {
  const currentUser = store.getCurrentUser();
  if (!child) {
    return `
      <div class="empty-state" style="padding: 60px 20px; text-align: center;">
        <div style="font-size: 50px; margin-bottom: 12px;">👨‍👩‍👧‍👦</div>
        <h3 style="font-size: 18px; font-weight: 800; color: var(--text-main); margin-bottom: 6px;">Welcome to Parent Executive Dashboard!</h3>
        <p style="font-size: 13.5px; color: var(--text-muted); max-width: 440px; margin: 0 auto 16px;">Add your children's profiles to assign study tasks, monitor subject balance, and celebrate weekly achievements.</p>
        <button type="button" class="btn btn-primary" onclick="openAddChildModal()" style="padding: 10px 24px; font-weight: 700;">
          ➕ Add First Child Profile
        </button>
      </div>
    `;
  }

  const taskData = getChildWeeklyTaskData(child.id);
  const { currentWeek, carriedOverTasks, activeTasks, completedThisWeekTasks, dashboardAllTasks, submittedTasks, allTasks } = taskData;
  const reward = store.getRewardForChild(child.id);
  const rewardHistory = store.getRewardHistoryForChild(child.id);

  const weeklyPts = child.weeklyPoints || 0;
  const targetPts = reward ? reward.targetPoints : 100;
  const progressPct = Math.min(100, Math.round((weeklyPts / targetPts) * 100));

  // Completion percentage
  const totalWeeklyTasks = dashboardAllTasks.length;
  const completedCount = completedThisWeekTasks.length;
  const completionPct = totalWeeklyTasks > 0 ? Math.round((completedCount / totalWeeklyTasks) * 100) : 0;

  // Today's tasks
  const todayTasks = (allTasks || []).filter(t => t.date === TODAY_STR);
  const todayCompleted = todayTasks.filter(t => t.status === 'completed');
  const todayPending = todayTasks.filter(t => t.status !== 'completed');

  // Subjects assigned vs Syllabus
  const assignedSubjectSet = new Set(dashboardAllTasks.map(t => t.subjectName).filter(Boolean));
  const syllabusType = child.syllabus && child.syllabus.includes('CBSE') ? 'cbse' : 'kerala';
  const gradeSubjects = store.getSubjectsForGrade(child.grade || 7, syllabusType) || [];
  const missedSubjects = gradeSubjects.filter(sub => !assignedSubjectSet.has(sub.name));

  // Subject distribution (supports All / Home / Classroom source filter when child has classroom context)
  const hasClassroomSubjectContext = (allTasks || []).some(t => t.source === 'classroom') ||
    (typeof store.isStudentEnrolledInAnyClassroom === 'function' && store.isStudentEnrolledInAnyClassroom(child.id));
  if (!hasClassroomSubjectContext) {
    parentOverviewSubjectSourceFilter = 'all';
  }
  const subjectDistTasks = parentOverviewSubjectSourceFilter === 'home'
    ? (dashboardAllTasks || []).filter(t => !t.source || t.source === 'home')
    : (parentOverviewSubjectSourceFilter === 'classroom'
        ? (dashboardAllTasks || []).filter(t => t.source === 'classroom')
        : (dashboardAllTasks || []));
  const distTotalTasks = subjectDistTasks.length;
  const distCompletedCount = subjectDistTasks.filter(t => t.status === 'completed').length;

  const subjectMap = {};
  subjectDistTasks.forEach(t => {
    const key = t.subjectName || 'Other';
    if (!subjectMap[key]) {
      subjectMap[key] = {
        name: key,
        icon: t.subjectIcon || '📚',
        total: 0,
        completed: 0,
        points: 0
      };
    }
    subjectMap[key].total++;
    if (t.status === 'completed') {
      subjectMap[key].completed++;
      subjectMap[key].points += (t.points || 0);
    }
  });

  const subjectList = Object.values(subjectMap).sort((a, b) => b.total - a.total || b.completed - a.completed);

  // SVG Donut slices
  const SLICE_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#06b6d4', '#ec4899', '#8b5cf6', '#f97316', '#3b82f6', '#14b8a6', '#84cc16'];
  let accumulatedOffset = 0;
  const circumference = 289.027; // 2 * PI * 46
  const donutSlicesSvg = subjectList.map((s, idx) => {
    s.color = SLICE_COLORS[idx % SLICE_COLORS.length];
    const sliceLen = distTotalTasks > 0 ? (s.total / distTotalTasks) * circumference : 0;
    const strokeDash = `${sliceLen} ${circumference - sliceLen}`;
    const offset = -accumulatedOffset;
    accumulatedOffset += sliceLen;
    return `<circle cx="65" cy="65" r="46" fill="none" stroke="${s.color}" stroke-width="18" stroke-dasharray="${strokeDash}" stroke-dashoffset="${offset}" style="transition: all 0.4s ease;"></circle>`;
  }).join('');

  return `
    <!-- Top KPI Executive Metrics Grid (Compact Zero-Redundancy Strip) -->
    <div class="executive-kpi-grid">
      
      <!-- Metric 1: Weekly Study Completion Rate -->
      <div class="card kpi-metric-card">
        <div style="position: relative; width: 50px; height: 50px; flex-shrink: 0;">
          <svg width="50" height="50" viewBox="0 0 60 60" style="transform: rotate(-90deg);">
            <circle cx="30" cy="30" r="24" fill="none" stroke="var(--border-color)" stroke-width="6"></circle>
            <circle cx="30" cy="30" r="24" fill="none" stroke="var(--primary)" stroke-width="6" stroke-dasharray="150.8" stroke-dashoffset="${150.8 * (1 - (completionPct / 100))}" stroke-linecap="round"></circle>
          </svg>
          <div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; color: var(--text-main);">
            ${completionPct}%
          </div>
        </div>
        <div style="min-width: 0; flex: 1;">
          <div class="kpi-metric-label">Weekly Completion</div>
          <div class="kpi-metric-val">${completedCount} of ${totalWeeklyTasks} Done</div>
          <div class="kpi-metric-sub">${currentWeek.displayLabel}</div>
        </div>
      </div>

      <!-- Metric 2: Awaiting Parent Review & Approval (Home Tasks only) -->
      ${(() => {
        const parentSubCount = submittedTasks.filter(t => t.source !== 'classroom').length;
        return `
          <div class="card kpi-metric-card" style="border-left: 3px solid ${parentSubCount > 0 ? '#9333ea' : 'var(--border-color)'};">
            <div style="width: 42px; height: 42px; border-radius: var(--radius-sm); background: ${parentSubCount > 0 ? '#faf5ff' : 'var(--bg-surface-alt)'}; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;">
              🔔
            </div>
            <div style="flex: 1; min-width: 0; overflow: hidden;">
              <div class="kpi-metric-label">Needs Approval</div>
              <div class="kpi-metric-val" style="color: ${parentSubCount > 0 ? '#7e22ce' : 'var(--text-main)'};">
                ${parentSubCount} ${parentSubCount === 1 ? 'Task' : 'Tasks'}
              </div>
              <div class="kpi-metric-sub">
                ${parentSubCount > 0 ? 'Ready for review' : 'No pending reviews'}
              </div>
            </div>
          </div>
        `;
      })()}

      <!-- Metric 3: Today's Tasks Focus -->
      ${(() => {
        const todayPendingPts = todayPending.reduce((sum, t) => sum + (parseInt(t.points, 10) || 0), 0);
        return `
          <div class="card kpi-metric-card">
            <div style="width: 42px; height: 42px; border-radius: var(--radius-sm); background: var(--bg-surface-alt); display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;">
              📅
            </div>
            <div style="flex: 1; min-width: 0; overflow: hidden;">
              <div class="kpi-metric-label">Today's Focus</div>
              <div class="kpi-metric-val" style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <span>${todayPending.length} Pending</span>
                ${todayPendingPts > 0 ? `<span style="font-size: 11px; font-weight: 800; color: #d97706; background: #fffbeb; border: 1px solid #fde68a; padding: 1px 7px; border-radius: 99px; white-space: nowrap;">⭐ +${todayPendingPts}</span>` : ''}
              </div>
              <div class="kpi-metric-sub" style="color: #16a34a; font-weight: 600;">
                ✓ ${todayCompleted.length} Completed today
              </div>
            </div>
          </div>
        `;
      })()}

      <!-- Metric 4: Weekend Goal Progress -->
      <div class="card kpi-metric-card">
        <div style="width: 42px; height: 42px; border-radius: var(--radius-sm); background: #fffbeb; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;">
          🏆
        </div>
        <div style="flex: 1; min-width: 0; overflow: hidden;">
          <div class="kpi-metric-label">Weekend Target</div>
          <div class="kpi-metric-val" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${reward ? escapeHtml(reward.prizeName) : 'Weekend Treat'}">
            ${reward ? escapeHtml(reward.prizeName) : 'Weekend Treat'}
          </div>
          <div class="kpi-metric-sub" style="color: #d97706; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            ⭐ ${weeklyPts} / ${targetPts} pts (${progressPct}%)
          </div>
        </div>
      </div>

    </div>

    <!-- Enrolled Classrooms & Active Tasks Slim Strip -->
    ${renderParentEnrolledClassroomsStrip(child, activeTasks)}

    <!-- Section 2: Actionable Pending Approvals Feed (Home Tasks only; Classroom Tasks are Teacher-approved) -->
    ${(() => {
      const parentSubmittedTasks = submittedTasks.filter(t => t.source !== 'classroom');
      const classroomSubmittedTasks = submittedTasks.filter(t => t.source === 'classroom');
      let html = '';
      if (parentSubmittedTasks.length > 0) {
        html += `
          <div class="card" style="padding: 18px; margin-bottom: 16px; border-radius: var(--radius-md); background: #fdf4ff; border: 1.5px solid #d8b4fe;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 22px;">📬</span>
                <div>
                  <h3 style="font-size: 15px; font-weight: 800; color: #6b21a8; margin: 0;">
                    ${escapeHtml(child.name)} Submitted ${parentSubmittedTasks.length} ${parentSubmittedTasks.length === 1 ? 'Task' : 'Tasks'} for Approval!
                  </h3>
                  <span style="font-size: 12px; color: #7e22ce;">
                    Review the completed study work and award reward stars &amp; stickers:
                  </span>
                </div>
              </div>
              <button class="btn btn-primary" onclick="switchTab('tasks')" style="background: #9333ea; font-size: 12px; padding: 6px 14px;">
                Open in Task List ➔
              </button>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${parentSubmittedTasks.map(t => `
                <div class="approval-task-card">
                  <div class="approval-task-left">
                    <span style="font-size: 22px; flex-shrink: 0;">${t.subjectIcon || '📚'}</span>
                    <div style="min-width: 0; flex: 1;">
                      <div class="approval-task-title">
                        ${escapeHtml(t.title)}
                      </div>
                      <div class="approval-task-meta">
                        <span class="approval-subject-badge">${escapeHtml(t.subjectName)}</span>
                        <span>•</span>
                        <span>Assigned for: ${formatDisplayDate(t.date)}</span>
                      </div>
                    </div>
                  </div>
                  <div class="approval-task-actions">
                    <span class="approval-points-badge">
                      ⭐ +${t.points} pts
                    </span>
                    <button class="btn btn-primary btn-approval-action" onclick="openParentApproveModal('${t.id}')">
                      ✅ Review &amp; Approve
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }
      if (classroomSubmittedTasks.length > 0) {
        html += `
          <div class="card" style="padding: 12px 16px; margin-bottom: 16px; border-radius: var(--radius-md); background: #f5f3ff; border: 1px dashed #c4b5fd; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;">
            <div style="display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700; color: #5b21b6;">
              <span>🏫</span>
              <span>${escapeHtml(child.name)} submitted ${classroomSubmittedTasks.length} classroom ${classroomSubmittedTasks.length === 1 ? 'task' : 'tasks'} — <strong>Awaiting Teacher Approval</strong></span>
            </div>
            <button type="button" class="btn btn-secondary" onclick="setParentTaskSourceFilter('tuition'); switchTab('tasks');" style="font-size: 12px; padding: 5px 12px;">
              View Status ➔
            </button>
          </div>
        `;
      }
      return html;
    })()}

    <!-- Section 3: Subject Health & Missed Curriculum Alert (Split 2-Column Grid) -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; margin-bottom: 20px;">
      
      <!-- Column 1: Subject Study Distribution Donut -->
      <div class="card" style="padding: 18px; margin: 0; border-radius: var(--radius-md); display: flex; flex-direction: column; justify-content: space-between;">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 12px;">
          <div>
            <h3 style="font-size: 15px; font-weight: 800; color: var(--text-main); margin: 0;">📊 Subject Study Distribution</h3>
            <span style="font-size: 12px; color: var(--text-muted);">Assigned &amp; completed tasks across subjects this week</span>
          </div>
          <div style="display: flex; align-items: center; gap: 6px; flex-shrink: 0;">
            ${hasClassroomSubjectContext ? `
              <select onchange="parentOverviewSubjectSourceFilter=this.value;renderApp();" title="Filter by Task Source" style="height: 34px; min-height: 34px; box-sizing: border-box; padding: 0 10px; line-height: 32px; vertical-align: middle; border: 1px solid var(--border-color); border-radius: 99px; font-size: 11.5px; font-weight: 700; font-family: inherit; background: var(--bg-surface-alt); color: var(--text-main); cursor: pointer;">
                <option value="all" ${parentOverviewSubjectSourceFilter === 'all' ? 'selected' : ''}>📋 All Sources</option>
                <option value="home" ${parentOverviewSubjectSourceFilter === 'home' ? 'selected' : ''}>🏡 Home</option>
                <option value="classroom" ${parentOverviewSubjectSourceFilter === 'classroom' ? 'selected' : ''}>🏫 Classroom</option>
              </select>
            ` : ''}
            <span style="height: 34px; box-sizing: border-box; display: inline-flex; align-items: center; font-size: 11.5px; font-weight: 800; color: var(--primary); background: var(--primary-light); padding: 0 10px; border-radius: 99px; white-space: nowrap;">
              ${distTotalTasks} Total
            </span>
          </div>
        </div>

        ${distTotalTasks === 0 ? `
          <div style="text-align: center; padding: 28px 12px; background: var(--bg-surface-alt); border-radius: var(--radius-sm); border: 1px dashed var(--border-color); font-size: 13px; color: var(--text-muted);">
            <span>No ${parentOverviewSubjectSourceFilter === 'classroom' ? 'classroom' : (parentOverviewSubjectSourceFilter === 'home' ? 'home' : 'study')} tasks assigned for ${escapeHtml(child.name)} yet this week.</span>
          </div>
        ` : `
          <div style="display: flex; align-items: center; justify-content: space-around; flex-wrap: wrap; gap: 16px; padding: 4px 0;">
            <!-- SVG Donut -->
            <div style="position: relative; width: 120px; height: 120px; flex-shrink: 0;">
              <svg width="120" height="120" viewBox="0 0 130 130" style="transform: rotate(-90deg);">
                <circle cx="65" cy="65" r="46" fill="none" stroke="var(--border-color)" stroke-width="18"></circle>
                ${donutSlicesSvg}
              </svg>
              <div style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none;">
                <span style="font-size: 18px; font-weight: 800; color: var(--text-main); line-height: 1;">${distCompletedCount} / ${distTotalTasks}</span>
                <span style="font-size: 9.5px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-top: 2px;">Completed</span>
              </div>
            </div>

            <!-- Subject Legend -->
            <div style="flex: 1; min-width: 170px; max-height: 160px; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; padding-right: 4px;">
              ${subjectList.map(s => {
                const pct = distTotalTasks > 0 ? Math.round((s.total / distTotalTasks) * 100) : 0;
                return `
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 3px 6px; border-radius: var(--radius-sm); background: var(--bg-surface-alt); min-height: 24px;">
                    <div style="display: flex; align-items: center; gap: 6px; min-width: 0; flex: 1;">
                      <span style="width: 8px; height: 8px; border-radius: 2px; background: ${s.color}; flex-shrink: 0;"></span>
                      <span style="font-size: 12px;">${s.icon}</span>
                      <span style="font-size: 11.5px; font-weight: 600; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(s.name)}</span>
                    </div>
                    <span style="font-size: 11px; font-weight: 700; color: var(--text-muted); flex-shrink: 0;">
                      ${s.completed}/${s.total} (${pct}%)
                    </span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `}
      </div>

      <!-- Column 2: Curriculum Balance & Missed Subjects Alert -->
      <div class="card" style="padding: 18px; margin: 0; border-radius: var(--radius-md); display: flex; flex-direction: column; justify-content: space-between;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <div>
            <h3 style="font-size: 15px; font-weight: 800; color: var(--text-main); margin: 0;">⚠️ Curriculum Balance &amp; Focus</h3>
            <span style="font-size: 12px; color: var(--text-muted);">${syllabusType === 'cbse' ? 'CBSE' : 'Kerala State'} • Class ${child.grade}</span>
          </div>
          <span style="font-size: 11px; font-weight: 700; color: ${missedSubjects.length > 0 ? '#b45309' : '#15803d'}; background: ${missedSubjects.length > 0 ? '#fffbeb' : '#ecfdf5'}; padding: 2px 8px; border-radius: 99px;">
            ${missedSubjects.length > 0 ? `${missedSubjects.length} Unattended` : 'All Covered ✓'}
          </span>
        </div>

        ${missedSubjects.length > 0 ? `
          <div style="background: #fffbeb; border: 1px dashed #f59e0b; border-radius: var(--radius-sm); padding: 12px; margin-bottom: 12px;">
            <div style="font-size: 13px; font-weight: 800; color: #92400e; margin-bottom: 4px;">
              ⚠️ Subjects without tasks this week:
            </div>
            <div style="font-size: 12px; color: #b45309; line-height: 1.4; margin-bottom: 8px;">
              ${escapeHtml(child.name)} hasn't received any study assignments for these syllabus subjects:
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 6px;">
              ${missedSubjects.slice(0, 5).map(m => `
                <span style="background: #ffffff; border: 1px solid #fde68a; color: #78350f; font-size: 11.5px; font-weight: 700; padding: 2px 8px; border-radius: 99px;">
                  ${m.icon || '📚'} ${escapeHtml(m.name)}
                </span>
              `).join('')}
              ${missedSubjects.length > 5 ? `<span style="font-size: 11px; color: #92400e; align-self: center;">+${missedSubjects.length - 5} more</span>` : ''}
            </div>
          </div>

          <button class="btn btn-primary" onclick="switchTab('add')" style="width: 100%; padding: 10px; font-size: 13px; font-weight: 700;">
            ➕ Assign Study Task for Missed Subjects ➔
          </button>
        ` : `
          <div style="text-align: center; padding: 24px 12px; background: #ecfdf5; border-radius: var(--radius-sm); border: 1px solid #a7f3d0;">
            <div style="font-size: 28px; margin-bottom: 4px;">🎉</div>
            <div style="font-size: 14px; font-weight: 800; color: #065f46; margin-bottom: 4px;">
              Great Curriculum Balance!
            </div>
            <div style="font-size: 12px; color: #047857;">
              Tasks have been assigned across all prescribed curriculum subjects for ${escapeHtml(child.name)}.
            </div>
          </div>
        `}
      </div>

    </div>

    <!-- Classroom Notices Widget (Supports Multiple Classrooms) -->
    ${renderParentClassroomNoticesWidget(child)}

    <!-- Teacher Progress Reports Card (Latest First, Max 3 + View All in Detailed Reports) -->
    ${(() => {
      const cfgOk = typeof isClassroomFeatureEnabled === 'function' && isClassroomFeatureEnabled();
      const rawReports = (cfgOk && typeof store.getStudentReportsForParent === 'function')
        ? store.getStudentReportsForParent(child.familyId, child.id)
        : [];
      if (rawReports.length === 0) return '';
      const sortedReports = [...rawReports].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      const visibleReports = sortedReports.slice(0, 1);
      return `
        <div class="card" style="padding:18px;margin-bottom:16px;border-left:4px solid #4f46e5;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
            <div style="font-size:15px;font-weight:800;color:var(--text-main);">📄 Teacher Progress Reports (${sortedReports.length})</div>
            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
              <span style="font-size:11px;font-weight:700;color:#4f46e5;background:#eef2ff;padding:3px 9px;border-radius:99px;white-space:nowrap;">Classroom Updates</span>
              ${sortedReports.length > 1 ? `
                <button type="button" onclick="parentDetailedReportSubTab='teacher_cards'; switchTab('report');" class="btn btn-secondary" style="height:28px;min-height:28px;padding:0 10px;font-size:11px;font-weight:700;border-radius:99px;white-space:nowrap;">
                  View All (${sortedReports.length}) ➔
                </button>
              ` : ''}
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${visibleReports.map((r, idx) => renderParentTeacherReportCard(r, idx === 0)).join('')}
          </div>
        </div>
      `;
    })()}

    <!-- Section 4: Quick Operational Navigation Bar -->
    <div style="display: flex; gap: 10px; flex-wrap: wrap;">
      <button class="btn btn-primary" onclick="switchTab('tasks')" style="flex: 1; min-width: 180px; padding: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 6px;">
        <span>📋 View Daily Tasks List</span> <span>➔</span>
      </button>
      <button class="btn btn-outline-primary" onclick="switchTab('add')" style="flex: 1; min-width: 180px; padding: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 6px;">
        <span>➕ Assign New Task</span>
      </button>
      <button class="btn btn-outline-primary" onclick="switchTab('report')" style="flex: 1; min-width: 180px; padding: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 6px;">
        <span>📊 Academic Performance Report</span>
      </button>
    </div>
  `;
}

// Clean & Organized Task Tab (Active/Pending by default to prevent clutter)
function renderParentTasksTab(child) {
  if (!child) {
    return `
      <div class="empty-state">
        <div class="empty-state-icon">🧒</div>
        <div class="empty-state-title">No child profiles found</div>
        <p>Click "Add Child" to add a student profile (Classes 1 to 12 / Plus Two).</p>
      </div>
    `;
  }

  const taskData = getChildWeeklyTaskData(child.id);
  const { currentWeek, carriedOverTasks, activeTasks, completedThisWeekTasks, dashboardAllTasks, submittedTasks } = taskData;

  // Filter based on view mode (Active is default!)
  let displayedTasks = activeTasks;
  if (taskViewMode === 'completed') {
    displayedTasks = completedThisWeekTasks;
  } else if (taskViewMode === 'all') {
    displayedTasks = dashboardAllTasks;
  }

  const hasClassroomTasks = dashboardAllTasks.some(t => t.source === 'classroom') ||
    (typeof store.isStudentEnrolledInAnyClassroom === 'function' && store.isStudentEnrolledInAnyClassroom(child.id));

  if (hasClassroomTasks) {
    if (parentTaskSourceFilter === 'home') {
      displayedTasks = displayedTasks.filter(t => !t.source || t.source === 'home');
    } else if (parentTaskSourceFilter === 'tuition') {
      displayedTasks = displayedTasks.filter(t => t.source === 'classroom');
      if (parentTaskClassroomFilter && parentTaskClassroomFilter !== 'all') {
        displayedTasks = displayedTasks.filter(t => t.classroomId === parentTaskClassroomFilter);
      }
    }
  } else {
    parentTaskSourceFilter = 'all';
    parentTaskClassroomFilter = 'all';
  }

  return `
    <!-- Study Week Banner (Mon to Fri) -->
    <div class="study-week-banner">
      <div class="study-week-badge">
        <span class="week-icon">📅</span>
        <div>
          <span class="week-title">Current Study Week (Mon – Fri)</span>
          <span class="week-dates">${currentWeek.displayLabel} • <strong style="color: var(--primary);">Today: ${getTodayFormattedLong()}</strong></span>
        </div>
      </div>
      <div class="week-stats-pill">
        ⭐ ${completedThisWeekTasks.length} / ${dashboardAllTasks.length} Done this week
      </div>
    </div>

    <!-- Alert Banner: Awaiting Parent Approval -->
    ${(() => {
      const parentSubTasks = submittedTasks.filter(t => t.source !== 'classroom');
      if (parentSubTasks.length === 0) return '';
      return `
        <div style="background: #fdf4ff; border: 1.5px solid #d8b4fe; border-radius: var(--radius-sm); padding: 12px 16px; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 20px;">🔔</span>
            <div>
              <div style="font-size: 14px; font-weight: 700; color: #6b21a8;">
                ${child.name} submitted ${parentSubTasks.length} task(s) for your approval!
              </div>
              <div style="font-size: 12px; color: #7e22ce;">
                Review and approve to award their reward points.
              </div>
            </div>
          </div>
          <button class="btn btn-primary" style="width: auto; padding: 6px 12px; font-size: 12px; background: #9333ea;" onclick="setTaskViewMode('active')">
            Review Submissions
          </button>
        </div>
      `;
    })()}

    <!-- Notice: Carried Over Tasks from previous weeks -->
    ${taskViewMode === 'active' && carriedOverTasks.length > 0 ? `
      <div style="background: var(--danger-light); border: 1px solid #fecaca; border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 14px; display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 18px;">⚠️</span>
        <div style="font-size: 13px; color: #991b1b; font-weight: 600;">
          Notice: ${carriedOverTasks.length} unfinished task(s) carried over from previous week are still <strong>Pending</strong>!
        </div>
      </div>
    ` : ''}

    <!-- Clean Clutter-Free View Switcher Pills -->
    <div class="view-mode-bar">
      <button class="view-mode-pill ${taskViewMode === 'active' ? 'active' : ''}" onclick="setTaskViewMode('active')">
        ⚡ Active &amp; Pending (${activeTasks.length})
      </button>
      <button class="view-mode-pill ${taskViewMode === 'completed' ? 'active' : ''}" onclick="setTaskViewMode('completed')">
        ✅ This Week's Completed (${completedThisWeekTasks.length})
      </button>
      <button class="view-mode-pill ${taskViewMode === 'all' ? 'active' : ''}" onclick="setTaskViewMode('all')">
        📋 All Tasks (${dashboardAllTasks.length})
      </button>
    </div>

    ${hasClassroomTasks ? `
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:var(--bg-surface-alt);padding:4px;border-radius:12px;border:1px solid var(--border-color);margin-bottom:12px;">
        <button type="button" onclick="setParentTaskSourceFilter('all')" class="btn ${parentTaskSourceFilter === 'all' ? 'btn-primary' : 'btn-secondary'}" style="font-size:12px;padding:6px 8px;">📋 All</button>
        <button type="button" onclick="setParentTaskSourceFilter('home')" class="btn ${parentTaskSourceFilter === 'home' ? 'btn-primary' : 'btn-secondary'}" style="font-size:12px;padding:6px 8px;">🏡 Home</button>
        <button type="button" onclick="setParentTaskSourceFilter('tuition')" class="btn ${parentTaskSourceFilter === 'tuition' ? 'btn-primary' : 'btn-secondary'}" style="font-size:12px;padding:6px 8px;">🏫 Classroom</button>
      </div>
      ${parentTaskSourceFilter === 'tuition' && parentTaskClassroomFilter !== 'all' ? (() => {
        const clsObj = (typeof store.getClassroomById === 'function') ? store.getClassroomById(parentTaskClassroomFilter) : null;
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:7px 12px;margin-bottom:12px;font-size:12px;font-weight:700;color:#065f46;">
            <span>🏫 Showing tasks from: <strong>${escapeHtml(clsObj ? clsObj.name : 'Selected Classroom')}</strong></span>
            <button type="button" onclick="parentTaskClassroomFilter='all';renderApp();" style="background:#ffffff;color:#059669;border:1px solid #a7f3d0;border-radius:99px;padding:3px 9px;font-size:11px;font-weight:800;cursor:pointer;font-family:inherit;">✕ Show All Classrooms</button>
          </div>
        `;
      })() : ''}
    ` : ''}

    ${taskViewMode === 'completed' ? `
      <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 12px; display: flex; align-items: center; gap: 4px;">
        <span>ℹ️ Showing tasks completed during this study week. Older weeks' records are archived in</span>
        <button onclick="switchTab('report')" style="background: none; border: none; color: var(--primary); font-weight: 700; cursor: pointer; text-decoration: underline; font-size: 12px; padding: 0;">Detailed Reports</button>.
      </div>
    ` : ''}

    ${displayedTasks.length === 0 ? `
      <div class="empty-state">
        <div class="empty-state-icon">
          ${taskViewMode === 'completed' ? '🌟' : '🎉'}
        </div>
        <div class="empty-state-title">
          ${taskViewMode === 'completed' ? 'No completed tasks yet this week' : (taskViewMode === 'active' ? 'All caught up! No active pending tasks' : 'No tasks assigned for this week')}
        </div>
        <p style="font-size: 14px; color: var(--text-muted);">
          ${taskViewMode === 'active' ? 'Great job! Click "Assign Task" to schedule new study tasks for this week.' : 'Tasks completed and approved during this week will appear here.'}
        </p>
      </div>
    ` : displayedTasks.map(t => {
      const cardHtml = renderTaskCard(t, true);
      if (t.source === 'classroom') {
        return renderClassroomTaskWrapper(t, cardHtml, '📎 Worksheet ↗');
      }
      return cardHtml;
    }).join('')}
  `;
}

function setTaskViewMode(mode) {
  taskViewMode = mode;
  renderApp();
}

var pendingDuplicateTask = null;

function handleDuplicateTask(taskId) {
  const task = store.getTaskById(taskId);
  if (!task) return;
  pendingDuplicateTask = { ...task };
  activeChildId = task.childId;
  activeTab = 'add';
  toggleMobileSidebar(false);
  renderApp();
  showToast('Task details copied! Subject & Points pre-filled. 📋', 'info');
}

function clearDuplicateDraft() {
  pendingDuplicateTask = null;
  renderApp();
}

function renderParentAddTaskTab(child) {
  if (!child) {
    return `
      <div class="empty-state">
        <div class="empty-state-icon">🧒</div>
        <div class="empty-state-title">No child profile selected</div>
        <p>Please add a student profile first by clicking "Add Child" in the top bar.</p>
      </div>
    `;
  }

  const subjects = store.getSubjectsForGrade(child.grade, child.syllabus);
  const categories = store.getCategories();

  // If there's a pending duplicate task for this child:
  const isDuplicating = pendingDuplicateTask && pendingDuplicateTask.childId === child.id;

  let defaultSubjectIdx = 0;
  if (isDuplicating && pendingDuplicateTask.subjectName) {
    const matchedIdx = subjects.findIndex(s => s.name.toLowerCase() === pendingDuplicateTask.subjectName.toLowerCase());
    if (matchedIdx !== -1) defaultSubjectIdx = matchedIdx;
  }

  let defaultCatId = categories[0] ? categories[0].id : 'homework';
  if (isDuplicating && pendingDuplicateTask.taskType) {
    defaultCatId = pendingDuplicateTask.taskType;
  }

  let defaultPoints = categories[0] ? categories[0].defaultPoints : 10;
  if (isDuplicating && pendingDuplicateTask.points) {
    defaultPoints = pendingDuplicateTask.points;
  }

  let defaultTitle = isDuplicating ? (pendingDuplicateTask.title || '') : '';

  return `
    <div class="card">
      <div class="section-head">
        <h3 class="section-title">Assign New Study Task</h3>
        <span style="font-size: 13px; color: var(--slate-600);">${escapeHtml(child.name)} (${getGradeLabel(child.grade)})</span>
      </div>

      ${isDuplicating ? `
        <div style="background: rgba(79, 70, 229, 0.08); border: 1px dashed var(--primary); border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center; font-size: 13px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 18px;">📋</span>
            <span>
              <strong>Duplicating Task:</strong> Subject, Category &amp; Points pre-filled. Edit instructions and assign!
            </span>
          </div>
          <button type="button" onclick="clearDuplicateDraft()" style="background: none; border: none; color: var(--danger); font-size: 12px; font-weight: 700; cursor: pointer; text-decoration: underline;">
            ✕ Clear Pre-fill
          </button>
        </div>
      ` : ''}

      <form onsubmit="handleCreateTask(event)">
        <input type="hidden" name="childId" value="${child.id}" />

        <div class="form-group">
          <label class="form-label">Task Date (Scheduled Date)</label>
          <input type="date" name="taskDate" class="form-input" value="${TODAY_STR}" required />
          <span style="font-size: 12px; color: var(--text-muted);">Tasks scheduled for Monday–Friday form the weekly study goal. If unfinished, they automatically carry over to the next week.</span>
        </div>

        <div class="form-group">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <label class="form-label" style="margin: 0;">Subject (Class ${child.grade} • ${child.syllabus && child.syllabus.includes('CBSE') ? '🏛️ CBSE' : '🌴 Kerala Syllabus'})</label>
            <a href="javascript:void(0)" onclick="switchTab('settings')" style="font-size: 12px; color: var(--primary); font-weight: 600;">
              ⚙️ Edit Subjects
            </a>
          </div>
          <select name="subjectIndex" class="form-select" required>
            ${subjects.map((s, idx) => `
              <option value="${idx}" ${idx === defaultSubjectIdx ? 'selected' : ''}>${s.icon || '📚'} ${s.name}</option>
            `).join('')}
          </select>
        </div>

        <div class="form-group">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <label class="form-label" style="margin: 0;">Task Category</label>
            <a href="javascript:void(0)" onclick="switchTab('settings')" style="font-size: 12px; color: var(--primary); font-weight: 600;">
              ⚙️ Edit Categories
            </a>
          </div>
          <select name="taskType" class="form-select" required onchange="handleTaskTypeChange(this)">
            ${categories.map(t => `
              <option value="${t.id}" data-pts="${t.defaultPoints}" ${t.id === defaultCatId ? 'selected' : ''}>${t.icon || '🏷️'} ${t.label} (Default: ${t.defaultPoints} pts)</option>
            `).join('')}
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Task Instructions / Details</label>
          <textarea name="title" class="form-textarea" rows="3" placeholder="e.g. Read Lesson 3, complete exercise questions 1-5, or revise for unit test..." required>${escapeHtml(defaultTitle)}</textarea>
        </div>

        <!-- Editable Reward Points with prominent styling -->
        <div class="form-group">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <label class="form-label" style="margin: 0;">Reward Points (Customizable)</label>
            <span style="font-size: 12px; color: var(--primary); font-weight: 700;">⭐ Editable Points</span>
          </div>
          <input type="number" id="task-points-input" name="points" class="form-input" value="${defaultPoints}" min="1" max="100" required />
          <span style="font-size: 12px; color: var(--slate-600);">You can set any custom points for this task. Points are awarded upon parent approval.</span>
        </div>

        <div style="display: flex; gap: 10px; margin-top: 20px;">
          <button type="submit" class="btn btn-primary">
            ✅ Assign Task
          </button>
          <button type="button" class="btn" style="background: var(--slate-200); color: var(--slate-700); width: auto;" onclick="switchTab('tasks')">
            Cancel
          </button>
        </div>
      </form>
    </div>
  `;
}

// ==========================================
// ADMIN EDIT TASK MODAL (Working Resiliently)
// ==========================================
function openEditTaskModal(taskId) {
  const task = store.getTaskById(taskId);
  if (!task) {
    showToast('Task not found.', 'error');
    return;
  }
  const child = store.getUserById(task.childId) || { grade: 7 };
  const subjects = store.getSubjectsForGrade(child.grade, child.syllabus);
  const categories = store.getCategories();

  const modalHtml = `
    <div class="modal-overlay" id="edit-task-modal" onclick="closeModalOnOutsideClick(event, 'edit-task-modal')">
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">✏️ Edit Active Task</h3>
          <button class="modal-close" onclick="closeModal('edit-task-modal')">✕</button>
        </div>

        <form onsubmit="handleSaveEditedTask(event, '${task.id}')">
          <div class="form-group">
            <label class="form-label">Task Date</label>
            <input type="date" name="taskDate" class="form-input" value="${task.date}" required />
          </div>

          <div class="form-group">
            <label class="form-label">Subject</label>
            <select name="subjectIndex" class="form-select" required>
              ${subjects.map((s, idx) => `
                <option value="${idx}" ${s.name === task.subjectName ? 'selected' : ''}>${s.icon || '📚'} ${s.name}</option>
              `).join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Task Category</label>
            <select name="taskType" class="form-select" required onchange="handleTaskTypeChange(this, 'edit-task-points-input')">
              ${categories.map(c => `
                <option value="${c.id}" data-pts="${c.defaultPoints}" ${c.id === task.taskType ? 'selected' : ''}>${c.icon || '🏷️'} ${c.label} (Default: ${c.defaultPoints} pts)</option>
              `).join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Task Instructions / Details</label>
            <textarea name="title" class="form-textarea" rows="3" required>${escapeHtml(task.title)}</textarea>
          </div>

          <div class="form-group">
            <label class="form-label">Reward Points (Editable)</label>
            <input type="number" id="edit-task-points-input" name="points" class="form-input" value="${task.points}" min="1" max="100" required />
          </div>

          <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button type="submit" class="btn btn-primary">
              💾 Save Changes
            </button>
            <button type="button" class="btn" style="background: var(--slate-200); color: var(--slate-700); width: auto;" onclick="closeModal('edit-task-modal')">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  showModal(modalHtml);
}

function handleSaveEditedTask(e, taskId) {
  e.preventDefault();
  const form = e.target;
  const task = store.getTaskById(taskId);
  if (!task) return;
  const child = store.getUserById(task.childId) || { grade: 7 };
  const subjects = store.getSubjectsForGrade(child.grade, child.syllabus);
  const categories = store.getCategories();

  const subject = subjects[parseInt(form.subjectIndex.value, 10)] || { name: task.subjectName, icon: task.subjectIcon };
  const cat = categories.find(c => c.id === form.taskType.value) || { id: task.taskType, label: task.taskTypeName };

  const updates = {
    date: form.taskDate.value,
    subjectName: subject.name,
    subjectIcon: subject.icon,
    taskType: cat.id,
    taskTypeName: cat.label,
    title: form.title.value.trim(),
    points: parseInt(form.points.value, 10) || 10
  };

  store.updateTask(taskId, updates);
  closeModal('edit-task-modal');
  showToast('Task updated successfully! ✅', 'success');
  renderApp();
}

// ==========================================
// OPTION 1: BOTTOM SHEET CHILD PROFILE SWITCHER
// ==========================================
function openChildSwitcherSheet() {
  const children = store.getChildren() || [];
  const currentChild = children.find(c => c.id === activeChildId) || (children.length > 0 ? children[0] : null);
  const todayStr = typeof getFormattedDate === 'function' ? getFormattedDate() : (typeof TODAY_STR !== 'undefined' ? TODAY_STR : new Date().toISOString().split('T')[0]);

  const modalHtml = `
    <div class="modal-overlay sheet-overlay" id="child-switcher-sheet-modal" onclick="closeModalOnOutsideClick(event, 'child-switcher-sheet-modal')">
      <div class="bottom-sheet-card" onclick="event.stopPropagation()">
        <div class="bottom-sheet-drag-handle"></div>
        
        <div class="bottom-sheet-header">
          <div class="bottom-sheet-header-left">
            <h3 class="bottom-sheet-title">Switch Student Profile</h3>
            <p class="bottom-sheet-subtitle">Select a child to view daily tasks and progress</p>
          </div>
          <button type="button" class="bottom-sheet-close" onclick="closeModal('child-switcher-sheet-modal')" title="Close">✕</button>
        </div>

        <div class="bottom-sheet-students-list">
          ${children.map(c => {
            const isSelected = c.id === (currentChild ? currentChild.id : '');
            let subtitleText = `⭐ ${c.totalPoints || c.weeklyPoints || 0} pts`;
            
            if (typeof getChildWeeklyTaskData === 'function') {
              const tData = getChildWeeklyTaskData(c.id);
              const submitted = tData.submittedTasks || [];
              const allT = tData.allTasks || [];
              const todayT = allT.filter(t => t.date === (typeof TODAY_STR !== 'undefined' ? TODAY_STR : (typeof getFormattedDate === 'function' ? getFormattedDate() : new Date().toISOString().split('T')[0])));
              const todayPending = todayT.filter(t => t.status !== 'completed');
              
              if (submitted.length > 0) {
                subtitleText = `🔔 ${submitted.length} task${submitted.length > 1 ? 's' : ''} needs review • ⭐ ${c.weeklyPoints || c.totalPoints || 0} pts`;
              } else if (todayPending.length > 0) {
                subtitleText = `⏳ ${todayPending.length} pending today • ⭐ ${c.weeklyPoints || c.totalPoints || 0} pts`;
              } else if (todayT.length > 0) {
                subtitleText = `✓ All ${todayT.length} tasks done today 🎉 • ⭐ ${c.weeklyPoints || c.totalPoints || 0} pts`;
              } else {
                subtitleText = `No tasks scheduled today • ⭐ ${c.weeklyPoints || c.totalPoints || 0} pts`;
              }
            }

            return `
              <div class="bottom-sheet-student-item ${isSelected ? 'active-item' : ''}" onclick="switchChildFromSheet('${c.id}')" role="button" tabindex="0">
                <div class="bottom-sheet-student-left">
                  <div class="bottom-sheet-student-avatar">${c.avatar || '🧒'}</div>
                  <div class="bottom-sheet-student-info">
                    <div class="bottom-sheet-student-name-row">
                      <span class="bottom-sheet-student-name">${escapeHtml(c.name)}</span>
                      <span class="bottom-sheet-grade-badge">${getGradeLabel(c.grade)}</span>
                      <span class="bottom-sheet-board-badge">${c.syllabus && c.syllabus.includes('CBSE') ? 'CBSE' : 'Kerala'}</span>
                    </div>
                    <div class="bottom-sheet-student-meta">${subtitleText}</div>
                  </div>
                </div>
                ${isSelected ? `
                  <span class="bottom-sheet-active-badge">✓ Active</span>
                ` : `
                  <span class="bottom-sheet-select-btn">Select</span>
                `}
              </div>
            `;
          }).join('')}
        </div>

        <div class="bottom-sheet-footer">
          <button type="button" class="btn-sheet-add-child" onclick="closeModal('child-switcher-sheet-modal'); openAddChildModal();">
            <span>➕</span> <span>Add New Child Profile</span>
          </button>
        </div>
      </div>
    </div>
  `;

  let container = document.getElementById('modal-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'modal-container';
    document.body.appendChild(container);
  }
  container.innerHTML = modalHtml;
}

function switchChildFromSheet(childId) {
  closeModal('child-switcher-sheet-modal');
  selectChild(childId);
}

// ==========================================
// ADMIN ADD & EDIT CHILD PROFILE MODALS
// ==========================================
function openAddChildModal() {
  const modalHtml = `
    <div class="modal-overlay" id="add-child-modal" onclick="closeModalOnOutsideClick(event, 'add-child-modal')">
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">➕ Add Student Profile</h3>
          <button class="modal-close" onclick="closeModal('add-child-modal')">✕</button>
        </div>

        <form onsubmit="handleSaveNewChild(event)">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" name="name" class="form-input" placeholder="e.g. Rahul, Meera" required autofocus />
          </div>

          <div class="form-group">
            <label class="form-label">Class / Standard (Classes 1 to 12 / Plus Two)</label>
            <select name="grade" class="form-select" required>
              ${[1,2,3,4,5,6,7,8,9,10,11,12].map(g => `
                <option value="${g}" ${g === 5 ? 'selected' : ''}>${getGradeLabel(g)}</option>
              `).join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Curriculum / Syllabus Board</label>
            <select name="syllabus" class="form-select" required>
              <option value="Kerala State Syllabus" selected>🌴 Kerala State Syllabus</option>
              <option value="CBSE">🏛️ CBSE (Central Board)</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Avatar</label>
            <select name="avatar" class="form-select">
              <option value="👦">👦 Boy</option>
              <option value="👧">👧 Girl</option>
              <option value="🧒" selected>🧒 Student</option>
              <option value="⭐">⭐ Star</option>
              <option value="🚀">🚀 Rocket</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">4-digit PIN</label>
            <input type="text" name="pin" class="form-input" value="${(typeof CURRENT_ENV_KEY !== 'undefined' && CURRENT_ENV_KEY === 'demo') ? '1234' : ''}" placeholder="e.g. 1234" maxlength="4" required />
          </div>

          <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button type="submit" class="btn btn-primary" style="flex: 1;">
              ✨ Add Student
            </button>
            <button type="button" class="btn btn-outline-secondary" onclick="closeModal('add-child-modal')">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  const container = document.getElementById('modal-container') || document.body;
  const temp = document.createElement('div');
  temp.innerHTML = modalHtml;
  container.appendChild(temp.firstElementChild);
}

function handleSaveNewChild(e) {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const grade = parseInt(form.grade.value, 10);
  const syllabus = form.syllabus ? form.syllabus.value : 'Kerala State Syllabus';
  const avatar = form.avatar.value;
  const pin = form.pin.value.trim() || '1234';
  const cur = store.getCurrentUser();
  const familyId = cur ? cur.familyId : 'fam_101';

  const newChild = {
    id: 'user_' + Date.now(),
    familyId,
    name,
    role: 'child',
    grade,
    syllabus,
    avatar,
    pin,
    weeklyPoints: 0,
    totalPoints: 0
  };

  store.addUser(newChild);
  store.saveRewardGoal(newChild.id, 'Weekend Treat & Prize 🎬🍿', 100);
  activeChildId = newChild.id;

  closeModal('add-child-modal');
  showToast(`Student profile "${name}" (${syllabus.includes('CBSE') ? 'CBSE' : 'Kerala State'}) added! 🎉`, 'success');
  renderApp();
}

function openEditChildModal(childId) {
  const child = store.getUserById(childId);
  if (!child) {
    showToast('Child profile not found.', 'error');
    return;
  }

  const isCbse = child.syllabus && child.syllabus.includes('CBSE');

  const modalHtml = `
    <div class="modal-overlay" id="edit-child-modal" onclick="closeModalOnOutsideClick(event, 'edit-child-modal')">
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">✏️ Edit Profile: ${escapeHtml(child.name)}</h3>
          <button class="modal-close" onclick="closeModal('edit-child-modal')">✕</button>
        </div>

        <form onsubmit="handleSaveEditedChild(event, '${child.id}')">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" name="name" class="form-input" value="${escapeHtml(child.name)}" required />
          </div>

          <div class="form-group">
            <label class="form-label">Class / Standard (Classes 1 to 12 / Plus Two)</label>
            <select name="grade" class="form-select" required>
              ${[1,2,3,4,5,6,7,8,9,10,11,12].map(g => `
                <option value="${g}" ${g === child.grade ? 'selected' : ''}>${getGradeLabel(g)}</option>
              `).join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Curriculum / Syllabus Board</label>
            <select name="syllabus" class="form-select" required>
              <option value="Kerala State Syllabus" ${!isCbse ? 'selected' : ''}>🌴 Kerala State Syllabus</option>
              <option value="CBSE" ${isCbse ? 'selected' : ''}>🏛️ CBSE (Central Board)</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Avatar</label>
            <select name="avatar" class="form-select">
              <option value="👦" ${child.avatar === '👦' ? 'selected' : ''}>👦 Boy</option>
              <option value="👧" ${child.avatar === '👧' ? 'selected' : ''}>👧 Girl</option>
              <option value="🧒" ${child.avatar === '🧒' ? 'selected' : ''}>🧒 Student</option>
              <option value="⭐" ${child.avatar === '⭐' ? 'selected' : ''}>⭐ Star</option>
              <option value="🚀" ${child.avatar === '🚀' ? 'selected' : ''}>🚀 Rocket</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">4-digit PIN</label>
            <input type="text" name="pin" class="form-input" value="${child.pin || '1234'}" maxlength="4" required />
          </div>

          <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button type="submit" class="btn btn-primary">
              💾 Save Changes
            </button>
            <button type="button" class="btn btn-outline-danger" onclick="handleDeleteChildProfile('${child.id}', '${escapeHtml(child.name)}')">
              🗑️ Delete Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  showModal(modalHtml);
}

function handleSaveEditedChild(e, childId) {
  e.preventDefault();
  const form = e.target;
  const updates = {
    name: form.name.value.trim(),
    grade: parseInt(form.grade.value, 10),
    syllabus: form.syllabus ? form.syllabus.value : 'Kerala State Syllabus',
    avatar: form.avatar.value,
    pin: form.pin.value.trim()
  };

  store.updateUser(childId, updates);
  closeModal('edit-child-modal');
  showToast('Profile updated successfully! ✅', 'success');
  renderApp();
}

function handleDeleteChildProfile(childId, childName) {
  showConfirmDialog({
    title: 'Delete Child Profile?',
    message: `Are you sure you want to permanently delete profile "${childName}" and all associated study tasks? This action cannot be undone.`,
    icon: '⚠️',
    confirmText: 'Delete Profile',
    isDanger: true,
    onConfirm: () => {
      store.deleteUser(childId);
      activeChildId = null;
      closeModal('edit-child-modal');
      showToast(`Profile "${childName}" was deleted.`, 'info');
      renderApp();
    }
  });
}
// HIGHLY ORGANIZED DETAILED REPORTING TAB
// ==========================================
function renderParentDetailedReportsTab(child) {
  if (!child) {
    return `
      <div class="empty-state">
        <div class="empty-state-icon">📊</div>
        <div class="empty-state-title">No child profile selected</div>
        <p>Please select or add a student profile to view academic performance reports.</p>
      </div>
    `;
  }

  const cfgOk = typeof isClassroomFeatureEnabled === 'function' && isClassroomFeatureEnabled();
  const teacherReports = (cfgOk && typeof store.getStudentReportsForParent === 'function')
    ? [...store.getStudentReportsForParent(child.familyId, child.id)].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    : [];
  const showTeacherCardsTab = teacherReports.length > 0 ||
    (typeof store.isStudentEnrolledInAnyClassroom === 'function' && store.isStudentEnrolledInAnyClassroom(child.id));
  if (!showTeacherCardsTab) {
    parentDetailedReportSubTab = 'tasks';
  }

  const subTabBarHtml = showTeacherCardsTab ? `
    <div style="display: flex; flex-wrap: wrap; gap: 6px; background: var(--bg-surface); padding: 6px; border-radius: 12px; border: 1px solid var(--border-color); margin-bottom: 16px;">
      <button type="button" onclick="parentDetailedReportSubTab='tasks';renderApp();" class="btn ${parentDetailedReportSubTab === 'tasks' ? 'btn-primary' : 'btn-secondary'}" style="height: 36px; padding: 0 14px; font-size: 12.5px; font-weight: 700;">
        📋 Task Reports
      </button>
      <button type="button" onclick="parentDetailedReportSubTab='teacher_cards';renderApp();" class="btn ${parentDetailedReportSubTab === 'teacher_cards' ? 'btn-primary' : 'btn-secondary'}" style="height: 36px; padding: 0 14px; font-size: 12.5px; font-weight: 700;">
        📄 Teacher Progress Cards (${teacherReports.length})
      </button>
    </div>
  ` : '';

  if (parentDetailedReportSubTab === 'teacher_cards' && showTeacherCardsTab) {
    const q = parentReportCardSearch.trim().toLowerCase();
    const anyVisible = teacherReports.some(r => {
      if (!q) return true;
      return `${r.classroomName || ''} ${r.teacherName || ''} ${r.periodLabel || ''} ${r.remarks || ''}`.toLowerCase().includes(q);
    });
    return `
      ${subTabBarHtml}
      <div class="card" style="padding: 18px; border-left: 4px solid #4f46e5;">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 14px;">
          <div>
            <h3 style="margin: 0; font-size: 16px; font-weight: 800; color: var(--text-main);">📄 Teacher Progress Cards (${teacherReports.length})</h3>
            <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">All progress evaluations shared by teachers for ${escapeHtml(child.name)}</div>
          </div>
          ${teacherReports.length > 0 ? `
            <input type="text" value="${escapeHtml(parentReportCardSearch)}" oninput="filterParentTeacherCardsList(this.value)" placeholder="🔍 Search classroom, teacher, period..." style="height: 36px; box-sizing: border-box; padding: 0 12px; border: 1px solid var(--border-color); border-radius: 10px; font-size: 12.5px; font-family: inherit; background: var(--bg-surface-alt); color: var(--text-main); min-width: 220px; flex: 1; max-width: 300px;">
          ` : ''}
        </div>
        ${teacherReports.length === 0 ? `
          <div style="text-align: center; padding: 28px 16px; color: var(--text-muted); font-size: 13px; border: 1px dashed var(--border-color); border-radius: 12px;">
            No teacher progress cards published for ${escapeHtml(child.name)} yet.
          </div>
        ` : `
          <div id="parent-teacher-cards-empty" style="display: ${anyVisible ? 'none' : 'block'}; text-align: center; padding: 20px; color: var(--text-muted); font-size: 13px; border: 1px dashed var(--border-color); border-radius: 12px;">
            No matching progress cards found.
          </div>
          <div style="display: flex; flex-direction: column; gap: 10px;">
            ${teacherReports.map((r, idx) => renderParentTeacherReportCard(r, idx === 0)).join('')}
          </div>
        `}
      </div>
    `;
  }

  const allTasks = store.getTasksForChild(child.id);
  const subjects = store.getSubjectsForGrade(child.grade, child.syllabus);

  // Apply Date Range Filter
  let filtered = allTasks.filter(t => {
    if (reportStartDate && t.date < reportStartDate) return false;
    if (reportEndDate && t.date > reportEndDate) return false;
    return true;
  });

  // Apply Status Filter
  if (reportStatusFilter === 'completed') {
    filtered = filtered.filter(t => t.status === 'completed');
  } else if (reportStatusFilter === 'submitted') {
    filtered = filtered.filter(t => t.status === 'submitted');
  } else if (reportStatusFilter === 'pending') {
    filtered = filtered.filter(t => t.status === 'pending');
  } else if (reportStatusFilter === 'overdue') {
    filtered = filtered.filter(t => t.status === 'pending' && t.date < TODAY_STR);
  }

  // Apply Subject Filter
  if (reportSubjectFilter !== 'all') {
    filtered = filtered.filter(t => t.subjectName === reportSubjectFilter);
  }

  // Calculate Metrics on filtered tasks
  const total = filtered.length;
  const completed = filtered.filter(t => t.status === 'completed').length;
  const submitted = filtered.filter(t => t.status === 'submitted').length;
  const pending = filtered.filter(t => t.status === 'pending').length;
  const overdue = filtered.filter(t => t.status === 'pending' && t.date < TODAY_STR).length;
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const pointsEarned = filtered.filter(t => t.status === 'completed').reduce((sum, t) => sum + (parseInt(t.points, 10) || 0), 0);

  return `
    ${subTabBarHtml}
    <!-- Organized Report Hero Header -->
    <div class="report-hero-header">
      <div class="report-hero-top">
        <div>
          <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; opacity: 0.8;">
            Academic Performance Report
          </div>
          <h2 class="report-hero-title">${child.name}</h2>
          <div class="report-hero-sub">
            Standard ${child.grade} • ${child.syllabus || 'Kerala State Syllabus'}
          </div>
        </div>

        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button class="btn btn-outline-primary" style="background: rgba(255,255,255,0.15); color: #ffffff; border-color: rgba(255,255,255,0.4); width: auto;" onclick="exportReportsCSV('${child.id}')" title="Download Excel/CSV Spreadsheet">
            📥 Export to CSV
          </button>
          <button class="btn btn-outline-primary" style="background: rgba(255,255,255,0.15); color: #ffffff; border-color: rgba(255,255,255,0.4); width: auto;" onclick="window.print()" title="Print or save as PDF">
            🖨️ Print Report
          </button>
        </div>
      </div>

      <!-- KPI Summary Cards -->
      <div class="stats-grid">
        <div class="stat-box" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);">
          <div class="stat-value" style="color: #ffffff;">${total}</div>
          <div class="stat-label" style="color: #cbd5e1;">Total Tasks</div>
        </div>
        <div class="stat-box" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);">
          <div class="stat-value" style="color: #34d399;">${completed}</div>
          <div class="stat-label" style="color: #cbd5e1;">Approved / Done</div>
        </div>
        <div class="stat-box" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);">
          <div class="stat-value" style="color: #c084fc;">${submitted}</div>
          <div class="stat-label" style="color: #cbd5e1;">Awaiting Approval</div>
        </div>
        <div class="stat-box" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);">
          <div class="stat-value" style="color: ${overdue > 0 ? '#f87171' : '#ffffff'};">${overdue}</div>
          <div class="stat-label" style="color: #cbd5e1;">Overdue Pending</div>
        </div>
        <div class="stat-box" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);">
          <div class="stat-value" style="color: #fbbf24;">${rate}%</div>
          <div class="stat-label" style="color: #cbd5e1;">Approved Rate</div>
        </div>
        <div class="stat-box" style="background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);">
          <div class="stat-value" style="color: #fbbf24;">⭐ ${pointsEarned}</div>
          <div class="stat-label" style="color: #cbd5e1;">Points Earned</div>
        </div>
      </div>
    </div>

    <!-- Organized Interactive Filter Card -->
    <div class="report-filters-card">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <h4 style="font-size: 14px; font-weight: 700; color: var(--slate-900);">
          🔍 Filter Report Records
        </h4>
        <button class="btn" style="width: auto; padding: 4px 10px; font-size: 12px; background: var(--slate-100); color: var(--slate-700);" onclick="resetReportFilters()">
          Reset Filters
        </button>
      </div>

      <div class="report-filters-grid">
        <!-- Date From -->
        <div class="form-group" style="margin-bottom: 0;">
          <label class="form-label">From Date:</label>
          <input type="date" class="form-input" value="${reportStartDate}" onchange="handleReportDateChange('start', this.value)" />
        </div>

        <!-- Date To -->
        <div class="form-group" style="margin-bottom: 0;">
          <label class="form-label">To Date:</label>
          <input type="date" class="form-input" value="${reportEndDate}" onchange="handleReportDateChange('end', this.value)" />
        </div>

        <!-- Status Filter -->
        <div class="form-group" style="margin-bottom: 0;">
          <label class="form-label">Task Status:</label>
          <select class="form-select" onchange="handleReportStatusChange(this.value)">
            <option value="all" ${reportStatusFilter === 'all' ? 'selected' : ''}>All Statuses</option>
            <option value="completed" ${reportStatusFilter === 'completed' ? 'selected' : ''}>✅ Approved & Completed Only</option>
            <option value="submitted" ${reportStatusFilter === 'submitted' ? 'selected' : ''}>🔔 Awaiting Approval Only</option>
            <option value="pending" ${reportStatusFilter === 'pending' ? 'selected' : ''}>⏳ Pending (Not Submitted)</option>
            <option value="overdue" ${reportStatusFilter === 'overdue' ? 'selected' : ''}>⚠️ Overdue Only</option>
          </select>
        </div>

        <!-- Subject Filter -->
        <div class="form-group" style="margin-bottom: 0;">
          <label class="form-label">Subject:</label>
          <select class="form-select" onchange="handleReportSubjectChange(this.value)">
            <option value="all" ${reportSubjectFilter === 'all' ? 'selected' : ''}>All Subjects</option>
            ${subjects.map(s => `
              <option value="${s.name}" ${reportSubjectFilter === s.name ? 'selected' : ''}>${s.icon || ''} ${s.name}</option>
            `).join('')}
          </select>
        </div>
      </div>

      <!-- Quick Preset Buttons -->
      <div class="preset-pills-bar">
        <span style="font-size: 12px; font-weight: 600; color: var(--text-muted); align-self: center;">Quick Presets:</span>
        <button class="preset-pill ${reportPreset === 'this_week' ? 'active' : ''}" onclick="applyReportDatePreset('this_week')">
          📅 This Study Week (Mon–Fri)
        </button>
        <button class="preset-pill ${reportPreset === 'prev_week' ? 'active' : ''}" onclick="applyReportDatePreset('prev_week')">
          ⏮️ Previous Week
        </button>
        <button class="preset-pill ${reportPreset === 'this_month' ? 'active' : ''}" onclick="applyReportDatePreset('this_month')">
          🗓️ This Month
        </button>
        <button class="preset-pill ${reportPreset === 'all_time' ? 'active' : ''}" onclick="applyReportDatePreset('all_time')">
          📚 All-Time History
        </button>
      </div>
    </div>

    <!-- Detailed Tasks Table -->
    ${(() => {
      const hasClassroomContext = allTasks.some(t => t.source === 'classroom') ||
        (typeof store.isStudentEnrolledInAnyClassroom === 'function' && store.isStudentEnrolledInAnyClassroom(child.id));
      return `
    <div class="card" style="padding: 16px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
        <h4 style="font-size: 15px; font-weight: 700; color: var(--slate-900);">
          Itemized Task List (${filtered.length} of ${allTasks.length} tasks matching)
        </h4>
      </div>

      <div class="report-table-wrapper">
        <table class="report-table">
          <thead>
            <tr>
              <th>Assigned Date</th>
              <th>Subject</th>
              ${hasClassroomContext ? '<th>Source</th>' : ''}
              <th>Task Instructions</th>
              <th>Category</th>
              <th>Points</th>
              <th>Status</th>
              <th>Timeline</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length === 0 ? `
              <tr>
                <td colspan="${hasClassroomContext ? 8 : 7}" style="text-align:center; padding: 28px; color: var(--slate-600);">
                  No tasks found matching the selected filters.
                </td>
              </tr>
            ` : filtered.map(t => {
              const isComp = t.status === 'completed';
              const isSubmitted = t.status === 'submitted';
              const isOverdue = !isComp && !isSubmitted && t.date < TODAY_STR;
              const isClassroom = t.source === 'classroom';
              return `
                <tr style="background: ${isComp ? '#f0fdf4' : (isSubmitted ? '#faf5ff' : (isOverdue ? '#fff5f5' : '#ffffff'))};">
                  <td style="white-space:nowrap; font-weight:700; color:var(--slate-800);">
                    ${formatDisplayDate(t.date)}
                  </td>
                  <td style="font-weight:600; white-space:nowrap;">
                    ${t.subjectIcon || '📚'} ${t.subjectName}
                  </td>
                  ${hasClassroomContext ? `
                    <td style="white-space:nowrap;">
                      ${isClassroom
                        ? `<span style="display:inline-flex;align-items:center;gap:4px;background:#ecfdf5;color:#059669;border:1px solid #a7f3d0;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:800;">🏫 ${escapeHtml(t.classroomName || 'Classroom')}</span>`
                        : `<span style="display:inline-flex;align-items:center;gap:4px;background:#eef2ff;color:#4f46e5;border:1px solid #c7d2fe;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:700;">🏡 Home</span>`
                      }
                    </td>
                  ` : ''}
                  <td>${t.title}</td>
                  <td>
                    <span class="task-type-badge">${t.taskTypeName || t.taskType}</span>
                  </td>
                  <td>
                    <strong>⭐ ${t.points}</strong>
                  </td>
                  <td style="white-space:nowrap;">
                    ${isComp ? `
                      <span class="badge-status completed" style="white-space:nowrap;">✓ Approved</span>
                    ` : (
                      isSubmitted ? `
                        <span class="badge-status submitted" style="white-space:nowrap;">🔔 Awaiting</span>
                      ` : (
                        isOverdue ? `
                          <span class="badge-status overdue" style="white-space:nowrap;">⚠️ Overdue</span>
                        ` : `
                          <span class="badge-status pending-today" style="white-space:nowrap;">⏳ Pending</span>
                        `
                      )
                    )}
                  </td>
                  <td style="white-space:nowrap; font-size: 11.5px; font-weight: 600;">
                    ${isComp ? `
                      <span style="color: var(--success-dark);">${(t.completedAt || t.approvedAt) ? `Approved: ${formatDisplayDateTime(t.completedAt || t.approvedAt)}` : 'Completed'}</span>
                    ` : (
                      isSubmitted ? `
                        <span style="color: #6b21a8;">${t.submittedAt ? `Submitted: ${formatDisplayDateTime(t.submittedAt)}` : 'Awaiting review'}</span>
                      ` : (
                        isOverdue ? `
                          <span style="color: var(--danger);">Since ${formatDisplayDate(t.date)}</span>
                        ` : `
                          <span style="color: var(--text-muted);">Due Today</span>
                        `
                      )
                    )}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
      `;
    })()}
  `;
}

function handleReportDateChange(type, val) {
  if (type === 'start') reportStartDate = val;
  if (type === 'end') reportEndDate = val;
  reportPreset = 'custom';
  renderApp();
}

function handleReportStatusChange(val) {
  reportStatusFilter = val;
  renderApp();
}

function handleReportSubjectChange(val) {
  reportSubjectFilter = val;
  renderApp();
}

function applyReportDatePreset(preset) {
  reportPreset = preset;
  const currentWeek = getCurrentStudyWeek();

  if (preset === 'all_time') {
    reportStartDate = '';
    reportEndDate = '';
  } else if (preset === 'this_week') {
    reportStartDate = currentWeek.mondayStr;
    reportEndDate = currentWeek.fridayStr;
  } else if (preset === 'prev_week') {
    const prevMon = new Date(currentWeek.monday);
    prevMon.setDate(currentWeek.monday.getDate() - 7);
    const prevFri = new Date(prevMon);
    prevFri.setDate(prevMon.getDate() + 4);
    reportStartDate = getFormattedDate(prevMon);
    reportEndDate = getFormattedDate(prevFri);
  } else if (preset === 'this_month') {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    reportStartDate = getFormattedDate(firstDay);
    reportEndDate = TODAY_STR;
  }

  renderApp();
}

function resetReportFilters() {
  reportStartDate = '';
  reportEndDate = '';
  reportStatusFilter = 'all';
  reportSubjectFilter = 'all';
  reportPreset = 'all_time';
  renderApp();
}

function exportReportsCSV(childId) {
  const child = store.getUserById(childId);
  if (!child) return;
  const allTasks = store.getTasksForChild(child.id);

  let filtered = allTasks.filter(t => {
    if (reportStartDate && t.date < reportStartDate) return false;
    if (reportEndDate && t.date > reportEndDate) return false;
    return true;
  });
  if (reportStatusFilter === 'completed') filtered = filtered.filter(t => t.status === 'completed');
  else if (reportStatusFilter === 'submitted') filtered = filtered.filter(t => t.status === 'submitted');
  else if (reportStatusFilter === 'pending') filtered = filtered.filter(t => t.status === 'pending');
  else if (reportStatusFilter === 'overdue') filtered = filtered.filter(t => t.status === 'pending' && t.date < TODAY_STR);
  if (reportSubjectFilter !== 'all') filtered = filtered.filter(t => t.subjectName === reportSubjectFilter);

  const hasClassroomContext = allTasks.some(t => t.source === 'classroom') ||
    (typeof store.isStudentEnrolledInAnyClassroom === 'function' && store.isStudentEnrolledInAnyClassroom(child.id));
  const headers = hasClassroomContext
    ? ['Task Date', 'Subject', 'Source', 'Category', 'Task Title', 'Points', 'Status', 'Submitted At', 'Approved At']
    : ['Task Date', 'Subject', 'Category', 'Task Title', 'Points', 'Status', 'Submitted At', 'Approved At'];
  const rows = filtered.map(t => {
    const baseRow = [
      t.date,
      `"${(t.subjectName || '').replace(/"/g, '""')}"`
    ];
    if (hasClassroomContext) {
      const srcLabel = t.source === 'classroom' ? `Classroom (${t.classroomName || 'Classroom'})` : 'Home';
      baseRow.push(`"${srcLabel.replace(/"/g, '""')}"`);
    }
    baseRow.push(
      `"${(t.taskTypeName || t.taskType || '').replace(/"/g, '""')}"`,
      `"${(t.title || '').replace(/"/g, '""')}"`,
      t.points || 10,
      t.status,
      t.submittedAt || '',
      t.completedAt || t.approvedAt || ''
    );
    return baseRow;
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Study_Report_${child.name}_Class_${child.grade}_${TODAY_STR}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Academic report exported to CSV! 📥', 'success');
}

// ==========================================
// SETTINGS TAB: SUBJECTS & CATEGORIES MANAGEMENT
// ==========================================
function changeSettingsSyllabus(syllabusType) {
  selectedSettingsSyllabus = syllabusType;
  renderApp();
}

function renderParentSettingsTab() {
  const currentFamily = store.getCurrentFamily();
  const isCbse = selectedSettingsSyllabus === 'cbse';
  const boardName = isCbse ? 'CBSE (Central Board)' : 'Kerala State Syllabus';
  const subjects = store.getSubjectsForGrade(selectedSettingsGrade, selectedSettingsSyllabus);
  const categories = store.getCategories();

  return `
    <!-- Family Workspace Info Banner -->
    <div class="card settings-family-card" style="background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%); border-color: #c4b5fd; margin-bottom: 20px;">
      <div class="settings-family-banner">
        <div>
          <div style="font-size: 11px; font-weight: 700; color: #6d28d9; text-transform: uppercase; letter-spacing: 0.5px;">Family Workspace Details</div>
          <h3 style="font-size: 18px; font-weight: 800; color: #4c1d95; margin: 2px 0 6px;">
            🏡 ${currentFamily ? escapeHtml(currentFamily.name) : "Family Workspace"}
          </h3>
          <p style="font-size: 13px; color: #5b21b6; margin: 0;">
            Share this Family Code with your kids so they can sign in from their phone, tablet, or browser.
          </p>
        </div>
        <div class="settings-family-code-box">
          <span style="font-size: 11px; font-weight: 700; color: #6d28d9; display: block;">FAMILY CODE</span>
          <span style="font-size: 22px; font-weight: 900; color: #5b21b6; letter-spacing: 1.5px;">${currentFamily ? currentFamily.code : 'KIDS101'}</span>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="section-head">
        <h3 class="section-title">⚙️ Admin Curriculum & Category Settings</h3>
      </div>
      <p style="font-size: 13px; color: var(--slate-600); margin-bottom: 16px;">
        As Parent Admin, you can customize subjects for both Kerala State Syllabus and CBSE (Classes 1 to 12 / Plus Two), as well as task categories and default points.
      </p>

      <!-- Section 1: Subjects by Board & Grade -->
      <div class="settings-section">
        <!-- Board Selection Pills -->
        <div class="settings-board-row">
          <div class="settings-board-col">
            <span style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; display: block; margin-bottom: 6px;">Select Curriculum Board</span>
            <div class="settings-board-pills">
              <button 
                type="button" 
                class="family-pill-btn ${!isCbse ? 'active' : ''}" 
                onclick="changeSettingsSyllabus('kerala')"
              >
                🌴 Kerala State Syllabus
              </button>
              <button 
                type="button" 
                class="family-pill-btn ${isCbse ? 'active' : ''}" 
                onclick="changeSettingsSyllabus('cbse')"
              >
                🏛️ CBSE (Central Board)
              </button>
            </div>
          </div>

          <div class="settings-grade-col">
            <label style="font-size: 13px; font-weight: 600;">Select Grade / Class:</label>
            <select class="form-select settings-grade-select" onchange="changeSettingsGrade(this.value)">
              ${[1,2,3,4,5,6,7,8,9,10,11,12].map(g => `
                <option value="${g}" ${g === selectedSettingsGrade ? 'selected' : ''}>${getGradeLabel(g)}</option>
              `).join('')}
            </select>
          </div>
        </div>

        <div class="settings-active-catalog-banner">
          <span>Active Catalog: <strong>${boardName} • ${getGradeLabel(selectedSettingsGrade)}</strong></span>
          <span style="font-weight: 700; color: var(--primary);">${subjects.length} Subjects</span>
        </div>

        <div class="item-list-table-wrapper">
          <table class="item-list-table">
            <thead>
              <tr>
                <th style="width: 50px;">Icon</th>
                <th>Subject Name</th>
                <th style="text-align: right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${subjects.map(s => `
                <tr>
                  <td style="font-size: 20px;">${s.icon || '📚'}</td>
                  <td style="font-weight: 600; color: var(--slate-900);">${escapeHtml(s.name)}</td>
                  <td style="text-align: right; white-space: nowrap;">
                    <button class="btn" style="width:auto; padding:4px 8px; font-size:12px; background:var(--slate-200); color:var(--slate-800);" onclick="openEditSubjectModal(${selectedSettingsGrade}, '${s.id}', '${selectedSettingsSyllabus}')">
                      ✏️ Edit
                    </button>
                    <button class="btn btn-outline-danger" onclick="handleDeleteSubject(${selectedSettingsGrade}, '${s.id}', '${selectedSettingsSyllabus}')">
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="settings-actions-row">
          <button class="btn btn-primary" onclick="openAddSubjectModal(${selectedSettingsGrade}, '${selectedSettingsSyllabus}')">
            ➕ Add Subject to ${isCbse ? 'CBSE' : 'Kerala'} Class ${selectedSettingsGrade}
          </button>
          <button class="btn btn-secondary-slate" onclick="handleResetSubjectsForGrade(${selectedSettingsGrade}, '${selectedSettingsSyllabus}')">
            🔄 Reset ${isCbse ? 'CBSE' : 'Kerala'} Class ${selectedSettingsGrade} to Defaults
          </button>
        </div>
      </div>

      <!-- Section 2: Task Categories Manager -->
      <div class="settings-section">
        <h4 style="font-size: 15px; font-weight: 700; color: var(--slate-900); margin-bottom: 8px;">
          2. Task Categories & Default Points (Editable)
        </h4>

        <div class="item-list-table-wrapper">
          <table class="item-list-table">
            <thead>
              <tr>
                <th style="width: 50px;">Icon</th>
                <th>Category Name</th>
                <th>Default Points</th>
                <th style="text-align: right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${categories.map(c => `
                <tr>
                  <td style="font-size: 20px;">${c.icon || '🏷️'}</td>
                  <td style="font-weight: 600; color: var(--slate-900);">${c.label}</td>
                  <td><strong>⭐ ${c.defaultPoints} pts</strong></td>
                  <td style="text-align: right; white-space: nowrap;">
                    <button class="btn" style="width:auto; padding:4px 8px; font-size:12px; background:var(--slate-200); color:var(--slate-800);" onclick="openEditCategoryModal('${c.id}')">
                      ✏️ Edit Points & Name
                    </button>
                    <button class="btn btn-outline-danger" onclick="handleDeleteCategory('${c.id}')">
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="settings-actions-row">
          <button class="btn btn-primary" onclick="openAddCategoryModal()">
            ➕ Add New Category
          </button>
          <button class="btn btn-secondary-slate" onclick="handleResetCategories()">
            🔄 Reset Categories
          </button>
        </div>
      </div>

      <!-- Section 3: Data Backup & Migration (Export / Import) -->
      <div class="settings-section">
        <h4 style="font-size: 15px; font-weight: 700; color: var(--slate-900); margin-bottom: 6px;">
          3. Local Backup &amp; Device Portability (Cloud-Ready)
        </h4>
        <p style="font-size: 12.5px; color: var(--slate-600); margin-bottom: 14px;">
          Download a complete backup file (.json) to safeguard student tasks, reward points, and custom curriculum. You can import this file to restore or sync data onto other laptops or mobile devices.
        </p>

        <div class="settings-actions-row">
          <button class="btn btn-primary" onclick="handleExportBackup()">
            💾 Download Backup (.json)
          </button>
          
          <label class="btn btn-secondary-slate" style="cursor: pointer; display: inline-flex; align-items: center; justify-content: center; margin: 0;">
            📂 Restore from Backup File
            <input type="file" accept=".json" onchange="handleImportBackup(event)" style="display: none;" />
          </label>
        </div>
      </div>
    </div>
  `;
}

function handleExportBackup() {
  const jsonStr = store.exportBackup();
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `KidsStudyTracker_Backup_${TODAY_STR}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Data backup downloaded successfully! 💾', 'success');
}

function handleImportBackup(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      showConfirmDialog({
        title: 'Restore Data Backup?',
        message: 'This will restore tasks, student profiles, and custom syllabus from the selected backup file. Continue?',
        icon: '⚠️',
        confirmText: 'Restore Backup',
        isDanger: true,
        onConfirm: () => {
          store.importBackup(data);
          showToast('Data restored successfully! ✅', 'success');
          renderApp();
        }
      });
    } catch (err) {
      showToast('Invalid backup file: ' + err.message, 'error');
    }
  };
  reader.readAsText(file);
}

function changeSettingsGrade(val) {
  selectedSettingsGrade = parseInt(val, 10);
  renderApp();
}

// ==========================================
// IN-APP SUBJECT MODALS & HANDLERS
// ==========================================
function openAddSubjectModal(grade, syllabusType = 'kerala') {
  const isCbse = syllabusType === 'cbse';
  const boardName = isCbse ? 'CBSE' : 'Kerala State';
  const modalHtml = `
    <div class="modal-overlay" id="add-subject-modal" onclick="closeModalOnOutsideClick(event, 'add-subject-modal')">
      <div class="modal-card" style="max-width: 440px;">
        <div class="modal-header">
          <h3 class="modal-title">➕ Add Subject (${boardName} Class ${grade})</h3>
          <button class="modal-close" onclick="closeModal('add-subject-modal')">✕</button>
        </div>
        <form onsubmit="handleSaveNewSubject(event, ${grade}, '${syllabusType}')">
          <div class="form-group">
            <label class="form-label">Subject Name</label>
            <input type="text" name="name" class="form-input" placeholder="e.g. Sanskrit, Coding, Environmental Studies" required autofocus>
          </div>
          <div class="form-group">
            <label class="form-label">Icon / Emoji</label>
            <input type="text" name="icon" class="form-input" value="📚" style="font-size: 18px;" required>
            <small style="color: var(--text-muted); font-size: 11px;">Pick an emoji icon like 📖, 🔬, 📐, ✍️, 🎨, 💻</small>
          </div>
          <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px;">
            <button type="button" class="btn" style="background: var(--slate-200); color: var(--slate-700); width: auto;" onclick="closeModal('add-subject-modal')">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary" style="width: auto;">
              ➕ Add Subject
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
  showModal(modalHtml);
}

function handleSaveNewSubject(e, grade, syllabusType = 'kerala') {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const icon = form.icon.value.trim() || '📚';
  if (!name) return;

  store.addSubject(grade, {
    id: 'sub_' + Date.now(),
    name,
    icon,
    color: '#4f46e5'
  }, syllabusType);
  closeModal('add-subject-modal');
  showToast(`Subject "${name}" added to Class ${grade}! ✅`);
  renderApp();
}

function openEditSubjectModal(grade, subjectId, syllabusType = 'kerala') {
  const subjects = store.getSubjectsForGrade(grade, syllabusType);
  const subj = subjects.find(s => s.id === subjectId);
  if (!subj) return;

  const modalHtml = `
    <div class="modal-overlay" id="edit-subject-modal" onclick="closeModalOnOutsideClick(event, 'edit-subject-modal')">
      <div class="modal-card" style="max-width: 440px;">
        <div class="modal-header">
          <h3 class="modal-title">✏️ Edit Subject: ${escapeHtml(subj.name)}</h3>
          <button class="modal-close" onclick="closeModal('edit-subject-modal')">✕</button>
        </div>
        <form onsubmit="handleSaveEditedSubject(event, ${grade}, '${subj.id}', '${syllabusType}')">
          <div class="form-group">
            <label class="form-label">Subject Name (Class ${grade})</label>
            <input type="text" name="name" class="form-input" value="${escapeHtml(subj.name)}" required autofocus>
          </div>
          <div class="form-group">
            <label class="form-label">Icon / Emoji</label>
            <input type="text" name="icon" class="form-input" value="${escapeHtml(subj.icon || '📚')}" style="font-size: 18px;" required>
          </div>
          <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px;">
            <button type="button" class="btn" style="background: var(--slate-200); color: var(--slate-700); width: auto;" onclick="closeModal('edit-subject-modal')">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary" style="width: auto;">
              💾 Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
  showModal(modalHtml);
}

function handleSaveEditedSubject(e, grade, subjectId, syllabusType = 'kerala') {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const icon = form.icon.value.trim() || '📚';
  if (!name) return;

  store.updateSubject(grade, subjectId, { name, icon }, syllabusType);
  closeModal('edit-subject-modal');
  showToast(`Subject "${name}" updated! ✅`);
  renderApp();
}

function handleDeleteSubject(grade, subjectId, syllabusType = 'kerala') {
  const subjects = store.getSubjectsForGrade(grade, syllabusType);
  const subj = subjects.find(s => s.id === subjectId);
  const name = subj ? subj.name : 'this subject';

  showConfirmDialog({
    title: 'Delete Subject?',
    message: `Are you sure you want to remove "${name}" from Class ${grade} curriculum?`,
    icon: '🗑️',
    confirmText: 'Delete Subject',
    isDanger: true,
    onConfirm: () => {
      store.deleteSubject(grade, subjectId, syllabusType);
      showToast(`Subject "${name}" deleted from Class ${grade}.`, 'info');
      renderApp();
    }
  });
}

function handleResetSubjectsForGrade(grade, syllabusType = 'kerala') {
  const isCbse = syllabusType === 'cbse';
  const boardName = isCbse ? 'CBSE' : 'Kerala State Syllabus';
  showConfirmDialog({
    title: `Reset ${boardName} Class ${grade} Subjects?`,
    message: `This will reset all subjects for Class ${grade} back to the official default ${boardName} catalog. Custom added subjects for this class will be cleared.`,
    icon: '🔄',
    confirmText: 'Reset to Defaults',
    isDanger: true,
    onConfirm: () => {
      store.resetSubjectsForGrade(grade, syllabusType);
      showToast(`Class ${grade} (${boardName}) subjects reset to defaults! 🔄`);
      renderApp();
    }
  });
}

// ==========================================
// IN-APP CATEGORY MODALS & HANDLERS
// ==========================================
function openAddCategoryModal() {
  const modalHtml = `
    <div class="modal-overlay" id="add-category-modal" onclick="closeModalOnOutsideClick(event, 'add-category-modal')">
      <div class="modal-card" style="max-width: 440px;">
        <div class="modal-header">
          <h3 class="modal-title">➕ Add Task Category</h3>
          <button class="modal-close" onclick="closeModal('add-category-modal')">✕</button>
        </div>
        <form onsubmit="handleSaveNewCategory(event)">
          <div class="form-group">
            <label class="form-label">Category Name</label>
            <input type="text" name="label" class="form-input" placeholder="e.g. Handwriting, Project, Spell Bee, Quran" required autofocus>
          </div>
          <div class="form-group">
            <label class="form-label">Default Reward Points</label>
            <input type="number" name="points" class="form-input" min="1" max="100" value="10" required>
            <small style="color: var(--text-muted); font-size: 11px;">Points awarded for completing tasks in this category</small>
          </div>
          <div class="form-group">
            <label class="form-label">Icon / Emoji</label>
            <input type="text" name="icon" class="form-input" value="🏷️" style="font-size: 18px;" required>
          </div>
          <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px;">
            <button type="button" class="btn" style="background: var(--slate-200); color: var(--slate-700); width: auto;" onclick="closeModal('add-category-modal')">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary" style="width: auto;">
              ➕ Add Category
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
  showModal(modalHtml);
}

function handleSaveNewCategory(e) {
  e.preventDefault();
  const form = e.target;
  const label = form.label.value.trim();
  const defaultPoints = parseInt(form.points.value, 10) || 10;
  const icon = form.icon.value.trim() || '🏷️';
  if (!label) return;

  store.addCategory({
    id: 'cat_' + Date.now(),
    label,
    icon,
    defaultPoints
  });
  closeModal('add-category-modal');
  showToast(`Category "${label}" added! ✅`);
  renderApp();
}

function openEditCategoryModal(id) {
  const categories = store.getCategories();
  const cat = categories.find(c => c.id === id);
  if (!cat) return;

  const modalHtml = `
    <div class="modal-overlay" id="edit-category-modal" onclick="closeModalOnOutsideClick(event, 'edit-category-modal')">
      <div class="modal-card" style="max-width: 440px;">
        <div class="modal-header">
          <h3 class="modal-title">✏️ Edit Category: ${escapeHtml(cat.label)}</h3>
          <button class="modal-close" onclick="closeModal('edit-category-modal')">✕</button>
        </div>
        <form onsubmit="handleSaveEditedCategory(event, '${cat.id}')">
          <div class="form-group">
            <label class="form-label">Category Name</label>
            <input type="text" name="label" class="form-input" value="${escapeHtml(cat.label)}" required autofocus>
          </div>
          <div class="form-group">
            <label class="form-label">Default Reward Points</label>
            <input type="number" name="points" class="form-input" min="1" max="100" value="${cat.defaultPoints || 10}" required>
            <small style="color: var(--text-muted); font-size: 11px;">Points awarded for completing tasks in this category</small>
          </div>
          <div class="form-group">
            <label class="form-label">Icon / Emoji</label>
            <input type="text" name="icon" class="form-input" value="${escapeHtml(cat.icon || '🏷️')}" style="font-size: 18px;" required>
          </div>
          <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px;">
            <button type="button" class="btn" style="background: var(--slate-200); color: var(--slate-700); width: auto;" onclick="closeModal('edit-category-modal')">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary" style="width: auto;">
              💾 Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
  showModal(modalHtml);
}

function handleSaveEditedCategory(e, id) {
  e.preventDefault();
  const form = e.target;
  const label = form.label.value.trim();
  const defaultPoints = parseInt(form.points.value, 10) || 10;
  const icon = form.icon.value.trim() || '🏷️';
  if (!label) return;

  store.updateCategory(id, { label, defaultPoints, icon });
  closeModal('edit-category-modal');
  showToast(`Category "${label}" updated! ✅`);
  renderApp();
}

function handleDeleteCategory(id) {
  const categories = store.getCategories();
  const cat = categories.find(c => c.id === id);
  const label = cat ? cat.label : 'this category';

  showConfirmDialog({
    title: 'Delete Category?',
    message: `Are you sure you want to delete category "${label}"?`,
    icon: '🗑️',
    confirmText: 'Delete Category',
    isDanger: true,
    onConfirm: () => {
      store.deleteCategory(id);
      showToast(`Category "${label}" deleted.`, 'info');
      renderApp();
    }
  });
}

function handleResetCategories() {
  showConfirmDialog({
    title: 'Reset Categories?',
    message: 'Reset all task categories back to the default catalog (Homework, Project, Revision, Reading, Extracurricular)?',
    icon: '🔄',
    confirmText: 'Reset to Defaults',
    isDanger: true,
    onConfirm: () => {
      store.resetCategories();
      showToast('Task categories reset to defaults.', 'info');
      renderApp();
    }
  });
}

function renderParentRewardsTab(child) {
  if (!child) {
    return `
      <div class="empty-state">
        <div class="empty-state-icon">🏆</div>
        <div class="empty-state-title">No child profile selected</div>
        <p>Please select or add a student profile to configure weekend reward goals.</p>
      </div>
    `;
  }

  const currentReward = store.getRewardForChild(child.id);
  const rewardHistory = store.getRewardHistoryForChild(child.id);
  const weeklyPts = child.weeklyPoints || 0;
  const targetPts = currentReward ? currentReward.targetPoints : 100;
  const progressPct = Math.min(100, Math.round((weeklyPts / targetPts) * 100));
  const isAchieved = weeklyPts >= targetPts;

  return `
    <div class="card" style="border-top: 4px solid var(--primary);">
      <div class="section-head">
        <h3 class="section-title">Weekend Prize & Goals</h3>
        <span style="font-size: 13px; font-weight: 600; color: var(--primary);">${escapeHtml(child.name)}</span>
      </div>

      <div style="background: var(--slate-100); border-radius: var(--radius-md); padding: 16px; margin-bottom: 18px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; flex-wrap: wrap; gap: 8px;">
          <span style="font-size: 14px; font-weight: 700; color: var(--slate-800);">Active Weekend Goal:</span>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="task-points-pill">⭐ ${weeklyPts} / ${targetPts} Points</span>
            <button type="button" class="btn btn-outline-danger" onclick="handleResetWeeklyStars('${child.id}', '${escapeHtml(child.name)}')" style="font-size: 11px; padding: 4px 9px; border-radius: var(--radius-sm);" title="Reset weekly points to 0 at any time">
              🔄 Reset Stars
            </button>
          </div>
        </div>
        <p style="font-size: 16px; font-weight: 700; color: var(--primary); margin-bottom: 10px;">
          ${currentReward ? escapeHtml(currentReward.prizeName) : 'No reward set yet'}
        </p>
        <div class="progress-bar-container" style="background: var(--slate-300);">
          <div class="progress-bar-fill" style="width: ${progressPct}%; background: ${isAchieved ? '#10b981' : '#4f46e5'};"></div>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; margin-top: 4px; color: var(--slate-600);">
          <span>${progressPct}% Completed</span>
          <span>${isAchieved ? '🎯 Target Achieved!' : `${targetPts - weeklyPts} points remaining`}</span>
        </div>
      </div>

      ${isAchieved ? `
        <div style="background: var(--success-light); border: 1px solid #a7f3d0; border-radius: var(--radius-sm); padding: 14px; margin-bottom: 16px; text-align: center;">
          <div style="font-size: 24px; margin-bottom: 4px;">🏆🎉</div>
          <h4 style="font-size: 15px; font-weight: 700; color: #065f46;">Target Reached! Weekend Reward Earned!</h4>
          <p style="font-size: 13px; color: #047857; margin-bottom: 12px;">You can hand over the prize and reset the weekly points for next week.</p>
          <button class="btn btn-success" onclick="handleClaimReward('${child.id}')" style="width: auto; padding: 8px 18px; margin: 0 auto;">
            🎁 Mark Reward Given & Reset Week
          </button>
        </div>
      ` : ''}

      <h4 style="font-size: 15px; font-weight: 700; margin-bottom: 12px; color: var(--slate-900);">Update Weekend Goal / Prize</h4>
      <form onsubmit="handleSaveReward(event)">
        <input type="hidden" name="childId" value="${child.id}" />

        <div class="form-group">
          <label class="form-label">Promised Weekend Reward / Prize</label>
          <input type="text" name="prizeName" class="form-input" value="${currentReward ? escapeHtml(currentReward.prizeName) : 'Weekend Ice Cream & Park Outing 🍦'}" placeholder="e.g. Favorite Dinner, New Book, Trip to Beach..." required />
        </div>

        <div class="form-group">
          <label class="form-label">Target Points for This Week</label>
          <input type="number" name="targetPoints" class="form-input" value="${targetPts}" min="20" max="500" required />
        </div>

        <button type="submit" class="btn btn-primary" style="margin-top: 10px;">
          💾 Save Weekend Reward Goal
        </button>
      </form>
    </div>

    <!-- Weekend Prize & Reward History Grid -->
    <div class="card" style="margin-top: 18px;">
      <div class="section-head" style="margin-bottom: 12px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 20px;">📜</span>
          <h3 class="section-title">Prize &amp; Reward History</h3>
        </div>
        <span style="font-size: 12px; font-weight: 600; color: var(--text-muted);">
          ${rewardHistory.length} Record${rewardHistory.length === 1 ? '' : 's'}
        </span>
      </div>

      ${rewardHistory.length === 0 ? `
        <div style="text-align: center; padding: 24px 16px; background: var(--bg-surface-alt); border-radius: var(--radius-md); border: 1px dashed var(--border-color);">
          <div style="font-size: 28px; margin-bottom: 6px;">🎁</div>
          <div style="font-size: 14px; font-weight: 700; color: var(--text-main);">No prizes awarded yet for ${escapeHtml(child.name)}</div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">
            When target stars are reached and you click "Mark Reward Given", awarded prizes will be recorded here!
          </div>
        </div>
      ` : `
        <div class="report-table-wrapper" style="border: 1px solid var(--border-color); border-radius: var(--radius-sm); overflow-x: auto;">
          <table class="report-table" style="min-width: 580px; width: 100%; margin: 0;">
            <thead>
              <tr style="background: var(--bg-surface-alt);">
                <th style="padding: 10px 14px; color: var(--text-main);">🏆 Prize Awarded</th>
                <th style="padding: 10px 14px; color: var(--text-main);">📅 Week / Date</th>
                <th style="padding: 10px 14px; color: var(--text-main); text-align: center;">⭐ Stars Reached</th>
                <th style="padding: 10px 14px; color: var(--text-main); text-align: center;">Status</th>
                <th style="padding: 10px 14px; color: var(--text-main); text-align: right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${rewardHistory.map(h => {
                const dateStr = h.rewardedAt ? new Date(h.rewardedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : (h.weekLabel || 'Past Week');
                return `
                  <tr>
                    <td style="padding: 12px 14px; font-weight: 700; color: var(--primary);">
                      ${escapeHtml(h.prizeName || 'Weekend Reward')}
                    </td>
                    <td style="padding: 12px 14px; font-size: 12px; color: var(--text-muted);">
                      <div style="font-weight: 600; color: var(--text-main);">${escapeHtml(h.weekLabel || 'Week Goal Completed')}</div>
                      <div style="font-size: 11px;">Awarded on ${dateStr}</div>
                    </td>
                    <td style="padding: 12px 14px; text-align: center;">
                      <span class="task-points-pill" style="font-size: 12px; font-weight: 700;">
                        ⭐ ${h.pointsAchieved || h.targetPoints || 100} / ${h.targetPoints || 100}
                      </span>
                    </td>
                    <td style="padding: 12px 14px; text-align: center;">
                      <span style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; border-radius: 99px; font-size: 11px; font-weight: 700;">
                        🎁 Handed Over
                      </span>
                    </td>
                    <td style="padding: 12px 14px; text-align: right;">
                      <button class="btn btn-outline-danger" onclick="handleDeleteRewardHistory('${h.id}', '${escapeHtml(h.prizeName || 'Prize')}')" style="padding: 4px 8px; font-size: 11px;" title="Delete this entry">
                        🗑️
                      </button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;
}

// ==========================================

function handleTaskTypeChange(selectElem, targetInputId = 'task-points-input') {
  const selectedOption = selectElem.options[selectElem.selectedIndex];
  if (!selectedOption) return;
  const pts = selectedOption.getAttribute('data-pts');
  const pointsInput = document.getElementById(targetInputId);
  if (pointsInput && pts) {
    pointsInput.value = pts;
  }
}

function handleCreateTask(e) {
  e.preventDefault();
  const form = e.target;
  const childId = form.childId.value;
  const child = store.getUserById(childId);
  const subjects = store.getSubjectsForGrade(child.grade, child.syllabus);
  const subject = subjects[parseInt(form.subjectIndex.value, 10)] || subjects[0];
  const categories = store.getCategories();
  const taskTypeObj = categories.find(t => t.id === form.taskType.value) || categories[0];

  const newTask = {
    id: 't_' + Date.now(),
    childId: childId,
    subjectName: subject.name,
    subjectIcon: subject.icon,
    taskType: taskTypeObj.id,
    taskTypeName: taskTypeObj.label,
    title: form.title.value.trim(),
    points: parseInt(form.points.value, 10) || 10,
    date: form.taskDate.value || TODAY_STR,
    status: 'pending',
    submittedAt: null,
    completedAt: null
  };

  store.addTask(newTask);
  pendingDuplicateTask = null;
  activeTab = 'tasks';
  taskViewMode = 'active';
  showToast('Study task assigned successfully! 📋', 'success');
  renderApp();
}

function handleDeleteTask(taskId) {
  showConfirmDialog({
    title: 'Delete Task?',
    message: 'Are you sure you want to permanently delete this study task?',
    icon: '🗑️',
    confirmText: 'Delete Task',
    isDanger: true,
    onConfirm: () => {
      store.deleteTask(taskId);
      showToast('Task deleted successfully.', 'info');
      renderApp();
    }
  });
}

// ==========================================
// PARENT TASK APPROVAL MODAL & STICKERS
// ==========================================
const ENCOURAGEMENT_STICKERS = [
  { icon: '⭐', label: 'Star Student!' },
  { icon: '🚀', label: 'Super Fast!' },
  { icon: '✍️', label: 'Neat Work!' },
  { icon: '💯', label: '100% Perfect!' },
  { icon: '🧠', label: 'Brilliant!' },
  { icon: '🏆', label: 'Champion!' }
];

const QUICK_REMARK_TEMPLATES = [
  'Excellent handwriting! ⭐',
  'Super fast and focused! 🚀',
  'Very neat and accurate work! ✍️',
  'Proud of your effort! Keep it up! 🌟',
  'Great job finishing on time! 👏'
];

function handleParentApproveTask(taskId) {
  openParentApproveModal(taskId);
}

function openParentApproveModal(taskId) {
  const task = store.getTaskById(taskId);
  if (!task) return;
  if (task.source === 'classroom') {
    if (typeof showToast === 'function') showToast('Classroom tasks can only be approved by the Teacher.', 'warning');
    return;
  }
  const child = store.getUserById(task.childId) || { name: 'Student' };

  const modalHtml = `
    <div class="modal-overlay" id="parent-approve-modal" onclick="closeModalOnOutsideClick(event, 'parent-approve-modal')">
      <div class="modal-card" style="max-width: 520px; width: 95%;">
        <div class="modal-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 12px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 26px;">⭐</span>
            <div>
              <h3 class="modal-title" style="margin: 0; font-size: 17px; font-weight: 800;">Approve Task &amp; Send Sticker</h3>
              <span style="font-size: 12px; color: var(--text-muted); font-weight: 600;">For ${escapeHtml(child.name)}</span>
            </div>
          </div>
          <button class="modal-close" onclick="closeModal('parent-approve-modal')">✕</button>
        </div>

        <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px 14px; margin: 14px 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <span style="font-size: 12px; font-weight: 700; color: var(--primary);">${escapeHtml(task.subjectName)}</span>
            <span class="task-points-pill" style="font-size: 12px; font-weight: 700;">+${task.points} Points</span>
          </div>
          <div style="font-size: 14px; font-weight: 700; color: var(--text-main);">${escapeHtml(task.title)}</div>
        </div>

        <form onsubmit="handleSaveTaskApproval(event, '${task.id}')">
          <!-- 1. Choose Digital Sticker -->
          <div class="form-group">
            <label class="form-label" style="display: flex; justify-content: space-between; align-items: center;">
              <span>1. Choose a Digital Reward Sticker 🎨</span>
              <span id="selected-sticker-badge" style="font-size: 11px; font-weight: 700; color: #047857; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 2px 8px; border-radius: 99px;">
                ⭐ Star Student!
              </span>
            </label>
            <input type="hidden" name="sticker" id="approve-sticker-icon" value="⭐" />
            <input type="hidden" name="stickerText" id="approve-sticker-text" value="Star Student!" />

            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 6px;">
              ${ENCOURAGEMENT_STICKERS.map((s, idx) => `
                <div class="sticker-select-card" 
                     id="sticker-opt-${idx}"
                     onclick="selectApprovalSticker('${s.icon}', '${escapeHtml(s.label)}', ${idx})"
                     style="cursor: pointer; border: 2px solid ${idx === 0 ? 'var(--primary)' : 'var(--border-color)'}; background: ${idx === 0 ? 'rgba(79, 70, 229, 0.08)' : 'var(--bg-surface)'}; border-radius: var(--radius-sm); padding: 8px 6px; text-align: center; transition: all 0.15s ease;">
                  <div style="font-size: 26px; line-height: 1; margin-bottom: 4px;">${s.icon}</div>
                  <div style="font-size: 11px; font-weight: 700; color: var(--text-main); line-height: 1.2;">${s.label}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- 2. Encouragement Note / Remark -->
          <div class="form-group" style="margin-top: 14px;">
            <label class="form-label">
              2. Encouragement Note for ${escapeHtml(child.name)} 💬
            </label>
            <input type="text" 
                   id="approve-remark-input" 
                   name="remark" 
                   class="form-input" 
                   value="Excellent work! Proud of you! ⭐" 
                   placeholder="e.g. Excellent handwriting!, Super fast!" 
                   maxlength="150" />
            
            <!-- Quick Suggestion Chips -->
            <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px;">
              ${QUICK_REMARK_TEMPLATES.map(tmpl => `
                <button type="button" 
                        onclick="setApprovalRemark('${escapeHtml(tmpl)}')" 
                        style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: 99px; padding: 3px 9px; font-size: 11px; color: var(--text-muted); cursor: pointer; transition: all 0.15s;"
                        onmouseover="this.style.borderColor='var(--primary)'; this.style.color='var(--primary)';"
                        onmouseout="this.style.borderColor='var(--border-color)'; this.style.color='var(--text-muted)';">
                  + ${tmpl}
                </button>
              `).join('')}
            </div>
          </div>

          ${task.revisionReason ? `
            <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: var(--radius-sm); padding: 8px 12px; margin-bottom: 12px; font-size: 12px; color: #92400e;">
              <strong>Previous Revision Note:</strong> "${escapeHtml(task.revisionReason)}"
            </div>
          ` : ''}

          <div style="display: flex; gap: 8px; margin-top: 20px; flex-wrap: wrap;">
            <button type="submit" class="btn btn-primary" style="flex: 1; min-width: 160px; padding: 10px 18px; font-size: 13.5px; font-weight: 700;">
              ✨ Approve &amp; Award +${task.points} Pts
            </button>
            <button type="button" class="btn" onclick="closeModal('parent-approve-modal'); openParentRejectModal('${task.id}')" style="background: #fffbeb; color: #b45309; border: 1.5px solid #fde68a; font-weight: 700; padding: 10px 14px; font-size: 13px;">
              🔄 Needs Revision
            </button>
            <button type="button" class="btn btn-outline-secondary" onclick="closeModal('parent-approve-modal')">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  showModal(modalHtml);
}

function selectApprovalSticker(icon, label, selectedIdx) {
  const iconInput = document.getElementById('approve-sticker-icon');
  const textInput = document.getElementById('approve-sticker-text');
  const badge = document.getElementById('selected-sticker-badge');
  if (iconInput) iconInput.value = icon;
  if (textInput) textInput.value = label;
  if (badge) badge.innerText = `${icon} ${label}`;

  ENCOURAGEMENT_STICKERS.forEach((_, idx) => {
    const card = document.getElementById(`sticker-opt-${idx}`);
    if (card) {
      if (idx === selectedIdx) {
        card.style.borderColor = 'var(--primary)';
        card.style.background = 'rgba(79, 70, 229, 0.08)';
      } else {
        card.style.borderColor = 'var(--border-color)';
        card.style.background = 'var(--bg-surface)';
      }
    }
  });
}

function setApprovalRemark(text) {
  const input = document.getElementById('approve-remark-input');
  if (input) {
    input.value = text;
    input.focus();
  }
}

function handleSaveTaskApproval(e, taskId) {
  e.preventDefault();
  const form = e.target;
  const sticker = form.sticker.value;
  const stickerText = form.stickerText.value;
  const remark = form.remark.value;

  const updated = store.approveTask(taskId, { sticker, stickerText, remark });
  closeModal('parent-approve-modal');
  if (updated) {
    triggerConfetti();
    showToast(`Task approved! ⭐ ${updated.points} points & sticker awarded!`, 'success');
    renderApp();
  }
}

const REVISION_QUICK_SUGGESTIONS = [
  'Handwriting needs to be neater ✍️',
  'Incomplete homework - finish all questions 📖',
  'Re-check calculations and corrections ➗',
  'Please read the lesson once more 📚',
  'Answer the questions in full sentences 📝'
];

function openParentRejectModal(taskId) {
  const task = store.getTaskById(taskId);
  if (!task) return;
  const child = store.getUserById(task.childId) || { name: 'Student' };

  const modalHtml = `
    <div class="modal-overlay" id="parent-reject-modal" onclick="closeModalOnOutsideClick(event, 'parent-reject-modal')">
      <div class="modal-card" style="max-width: 520px; width: 95%;">
        <div class="modal-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 12px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 26px;">🔄</span>
            <div>
              <h3 class="modal-title" style="margin: 0; font-size: 17px; font-weight: 800; color: #b45309;">Request Task Revision</h3>
              <span style="font-size: 12px; color: var(--text-muted); font-weight: 600;">For ${escapeHtml(child.name)} • ${task.subjectIcon || '📚'} ${escapeHtml(task.title)}</span>
            </div>
          </div>
          <button class="modal-close" onclick="closeModal('parent-reject-modal')">✕</button>
        </div>

        <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: var(--radius-sm); padding: 10px 14px; margin: 14px 0; display: flex; align-items: center; gap: 10px;">
          <span style="font-size: 20px;">ℹ️</span>
          <span style="font-size: 12.5px; color: #92400e; font-weight: 600; line-height: 1.35;">
            This homework will be sent back to <strong>${escapeHtml(child.name)}</strong>'s pending list with your revision instructions.
          </span>
        </div>

        <form onsubmit="handleSaveTaskRevision(event, '${task.id}')">
          <div class="form-group">
            <label class="form-label" style="font-weight: 800; color: var(--text-main);">
              Reason for Revision / Note for ${escapeHtml(child.name)} *
            </label>
            <textarea id="reject-reason-input" 
                      name="reason" 
                      class="form-input" 
                      rows="3" 
                      style="width: 100%; resize: vertical; min-height: 80px; font-size: 13.5px; line-height: 1.4; box-sizing: border-box;"
                      placeholder="e.g. Please finish question 4 and 5, and write answers neatly..." 
                      required></textarea>
            
            <!-- Quick Suggestion Chips -->
            <div style="margin-top: 10px;">
              <div style="font-size: 11px; font-weight: 700; color: var(--text-muted); margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px;">
                💡 Quick suggestions (Click to add):
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                ${REVISION_QUICK_SUGGESTIONS.map(tmpl => `
                  <button type="button" 
                          onclick="setRevisionReason('${escapeHtml(tmpl)}')" 
                          style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: 99px; padding: 4px 10px; font-size: 11.5px; color: var(--text-main); font-weight: 600; cursor: pointer; transition: all 0.15s;"
                          onmouseover="this.style.borderColor='#f59e0b'; this.style.color='#b45309'; this.style.background='#fffbeb';"
                          onmouseout="this.style.borderColor='var(--border-color)'; this.style.color='var(--text-main)'; this.style.background='var(--bg-surface-alt)';">
                    + ${tmpl}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button type="submit" class="btn" style="flex: 1; padding: 11px 18px; font-size: 13.5px; font-weight: 800; background: #f59e0b; color: #ffffff; border: none; box-shadow: 0 2px 4px rgba(245, 158, 11, 0.3); border-radius: var(--radius-sm);">
              🔄 Send Back for Revision
            </button>
            <button type="button" class="btn btn-outline-secondary" onclick="closeModal('parent-reject-modal')">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  showModal(modalHtml);
  setTimeout(() => {
    const el = document.getElementById('reject-reason-input');
    if (el) el.focus();
  }, 100);
}

function setRevisionReason(text) {
  const input = document.getElementById('reject-reason-input');
  if (input) {
    if (input.value.trim()) {
      input.value = input.value.trim() + ', ' + text;
    } else {
      input.value = text;
    }
    input.focus();
  }
}

function handleSaveTaskRevision(e, taskId) {
  e.preventDefault();
  const form = e.target;
  const reason = form.reason.value.trim();
  if (!reason) {
    showToast('Please enter a revision reason.', 'warning');
    return;
  }

  const updated = store.rejectTask(taskId, reason);
  closeModal('parent-reject-modal');
  if (updated) {
    showToast('Task sent back to student for revision with your instructions! 🔄', 'info');
    renderApp();
  }
}

function handleParentRejectTask(taskId) {
  openParentRejectModal(taskId);
}

function handleSaveReward(e) {
  e.preventDefault();
  const form = e.target;
  const childId = form.childId.value;
  const prizeName = form.prizeName.value.trim();
  const targetPoints = parseInt(form.targetPoints.value, 10);

  if (!targetPoints || targetPoints < 10) {
    showToast('Please enter a valid target points value (min 10 points).', 'warning');
    return;
  }

  store.saveRewardGoal(childId, prizeName, targetPoints);
  showToast(`Weekend Reward Goal updated (${targetPoints} pts)! 🎯`, 'success');
  renderApp();
}

function handleClaimReward(childId) {
  showConfirmDialog({
    title: 'Claim Weekend Reward? 🎉',
    message: 'Mark this weekend reward as awarded and reset weekly points for a fresh new study week?',
    icon: '🎁',
    confirmText: 'Award Reward',
    isDanger: false,
    onConfirm: () => {
      store.markRewardGiven(childId);
      triggerConfetti();
      showToast('Weekend reward marked as awarded! 🌟', 'success');
      renderApp();
    }
  });
}

function handleResetWeeklyStars(childId, childName) {
  showConfirmDialog({
    title: 'Reset Weekly Stars? 🔄',
    message: `Are you sure you want to reset ${childName}'s weekly stars to 0? (Lifetime total points will be preserved).`,
    icon: '⭐',
    confirmText: 'Yes, Reset Stars',
    isDanger: true,
    onConfirm: () => {
      store.resetChildWeeklyPoints(childId);
      showToast(`Weekly stars reset to 0 for ${childName}.`, 'info');
      renderApp();
    }
  });
}

function handleDeleteRewardHistory(rewardId, prizeName) {
  showConfirmDialog({
    title: 'Delete History Entry? 🗑️',
    message: `Remove "${prizeName}" from the prize history?`,
    icon: '🗑️',
    confirmText: 'Delete',
    isDanger: true,
    onConfirm: () => {
      store.deleteRewardHistory(rewardId);
      showToast('Prize history record removed.', 'info');
      renderApp();
    }
  });
}

// ==========================================
// PARENT HELP & USER GUIDE TAB (In-App)
// ==========================================
function renderParentHelpTab() {
  const currentFamily = store.getCurrentFamily();
  const familyCode = currentFamily ? currentFamily.code : 'KIDS101';

  return `
    <!-- Help Hero Banner -->
    <div class="help-hero-card">
      <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; opacity: 0.9;">Documentation &amp; User Manual</div>
      <h2 style="font-size: 20px; font-weight: 800; margin: 4px 0 6px; color: #ffffff;">❓ Help &amp; Learning Center</h2>
      <p style="font-size: 13px; margin: 0; opacity: 0.95; line-height: 1.4;">
        Everything you need to know about setting up routines, awarding reward points, approving homework, and installing the app on your phones.
      </p>
    </div>

    <!-- Topic 1: Quick Start & Family Workspace -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">👨‍👩‍👧</span>
        <h3 class="help-topic-title">1. Getting Started &amp; Student Setup</h3>
      </div>
      <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 12px;">
        Connect your entire household with one private workspace code and personal student PINs.
      </p>

      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Family Code:</strong> Your private family code is <code style="background: var(--bg-surface-alt); padding: 2px 7px; border-radius: 4px; font-weight: 800; color: var(--primary); border: 1px solid var(--border-color);">${familyCode}</code>. Share this code with your kids so they can sign in from their phone, tablet, or PC.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Adding Children:</strong> Click <strong>"➕ Add Child"</strong> in the top bar to create a profile. Set their Name, Avatar, Standard (Classes 1–10), Syllabus (Kerala State or CBSE), and a secret 4-digit student PIN.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">3</span>
          <div>
            <strong>Student Login:</strong> Open this app on the child's device, enter the Family Code (<code style="color: var(--primary); font-weight: 700;">${familyCode}</code>) and their 4-digit PIN. They will see a cheerful dashboard with their daily checklist!
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 2: Executive Dashboard & Real-Time Monitoring -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">📊</span>
        <h3 class="help-topic-title">2. Executive Dashboard &amp; Real-Time Monitoring</h3>
      </div>
      <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 12px;">
        Get an instant executive birds-eye view of your child's weekly momentum, pending approvals, and syllabus health.
      </p>

      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>4 Top KPI Health Cards:</strong>
            <ul style="margin: 4px 0 0 16px; padding: 0; font-size: 12.5px; color: var(--text-muted); line-height: 1.5;">
              <li><strong>Weekly Completion:</strong> Visual circular gauge displaying completion percentage and total tasks done this study week.</li>
              <li><strong>Needs Approval Alert:</strong> Real-time counter of study tasks submitted by the student ready for your review.</li>
              <li><strong>Today's Focus:</strong> Pending vs completed count for today's scheduled study sessions with today's date badge.</li>
              <li><strong>Weekend Target:</strong> Active weekend reward goal and percentage of target stars accumulated so far.</li>
            </ul>
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>One-Click 'Needs Approval' Action Feed:</strong> When a child submits written homework, a dedicated review card appears directly on the executive dashboard. Click <strong>"✅ Review &amp; Approve"</strong> to inspect their work, write encouragement, and award stars &amp; stickers without switching tabs.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">3</span>
          <div>
            <strong>Subject Study Distribution (SVG Donut Chart):</strong> Analyzes where your child spends study time across Malayalam, English, Mathematics, Science, and Social Studies. Color-coded slices and percentages help prevent subject imbalance.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">4</span>
          <div>
            <strong>Curriculum Balance &amp; Missed Subjects Alert:</strong> The dashboard automatically cross-checks your child's class syllabus against active tasks and flags unattended subjects (e.g. Hindi, Science). Click <strong>"➕ Assign Study Task for Missed Subjects"</strong> to instantly schedule lessons for neglected areas.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 3: Daily Study Routine & Carryover -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">📋</span>
        <h3 class="help-topic-title">3. Assigning Daily Tasks &amp; Habits</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Assign Task:</strong> Go to the <strong>"➕ Assign Task"</strong> tab. Pick the subject, study category (Reading, Homework, Revision), write specific instructions, and set the reward points (default 10 pts).
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Duplicate Routine Tasks:</strong> For recurring daily homework (like Daily Math Practice), click the <strong>"📋 Duplicate"</strong> button on any task card to instantly schedule it again without retyping.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">3</span>
          <div>
            <strong>Automatic Carryover:</strong> If a task is not finished on the assigned date, it automatically carries over to the next day as <em>"⚠️ Carried Over"</em> until it is completed.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 4: Student Submission & Parent Approval -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">📬</span>
        <h3 class="help-topic-title">4. Student Submission &amp; Parent Approval</h3>
      </div>
      <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 12px;">
        Maintain high study standards with two-way verification before points are credited to the student's wallet.
      </p>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Child Submits:</strong> After finishing reading or writing, the student clicks <em>"📬 Submit for Parent Approval"</em> on their phone.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Parent Approves:</strong> On the Parent Dashboard, review their work and click <strong>"✅ Approve (+Points)"</strong>. You can award encouraging digital stickers (⭐ 🌟 🏆 🚀 💯) and write a proud remark.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">3</span>
          <div>
            <strong>Needs Revision:</strong> If homework is messy or incomplete, click <strong>"🔄 Needs Revision"</strong>. It will be sent back to the child's pending list with a friendly revision note.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 5: Weekend Prizes & Goals -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">🏆</span>
        <h3 class="help-topic-title">5. Weekend Prizes, Target Stars &amp; Trophies</h3>
      </div>
      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Set Target Stars:</strong> In the <strong>"🏆 Weekend Prize"</strong> tab, enter an agreed weekend reward (e.g., <em>"Beach Outing &amp; Ice Cream"</em>) and the goal stars needed (e.g., <em>100 points</em>).
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Target Unlocked:</strong> When the student earns 100 points during the week, festive confetti fires on their screen with the message <em>"Target Unlocked!"</em>.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">3</span>
          <div>
            <strong>Mark Reward Given:</strong> Over the weekend, click <em>"🎁 Mark Reward Given"</em> to permanently record the prize in the child's <strong>📜 Trophy Case</strong>.
          </div>
        </div>
      </div>
    </div>

    <!-- Topic 6: Mobile App Installation (PWA) -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">📱</span>
        <h3 class="help-topic-title">6. Install as Mobile App (Android &amp; iOS)</h3>
      </div>
      <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 12px;">
        You don't need app stores. This web app installs directly onto your phone screen with full offline caching!
      </p>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin-top: 10px;">
        <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px 14px;">
          <div style="font-weight: 700; color: #16a34a; font-size: 14px; margin-bottom: 6px;">🤖 Android (Google Chrome)</div>
          <ol style="padding-left: 18px; font-size: 12.5px; color: var(--text-main); line-height: 1.5; margin: 0;">
            <li>Open the site in Google Chrome.</li>
            <li>Tap the 3-dots menu (<strong>⋮</strong>) in the top-right corner.</li>
            <li>Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</li>
            <li>Tap <strong>Install</strong> to add the icon to your home screen.</li>
          </ol>
        </div>

        <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px 14px;">
          <div style="font-weight: 700; color: #2563eb; font-size: 14px; margin-bottom: 6px;">🍎 iPhone &amp; iPad (Safari)</div>
          <ol style="padding-left: 18px; font-size: 12.5px; color: var(--text-main); line-height: 1.5; margin: 0;">
            <li>Open the site in Apple Safari.</li>
            <li>Tap the <strong>Share</strong> button (box with upward arrow).</li>
            <li>Scroll down and tap <strong>"Add to Home Screen"</strong>.</li>
            <li>Tap <strong>Add</strong> in the top-right corner.</li>
          </ol>
        </div>
      </div>
    </div>

    <!-- Topic 7: Contact Support & Help Desk -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">🎧</span>
        <h3 class="help-topic-title">7. Contact Support &amp; Help Desk</h3>
      </div>
      <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 12px;">
        Have a question about routines, point allocations, or spotted an issue? Our direct helpdesk is built right into your dashboard.
      </p>

      <div class="help-step-list">
        <div class="help-step-item">
          <span class="help-step-num">1</span>
          <div>
            <strong>Submit Inquiries:</strong> Click the <strong>"🎧 Contact Support"</strong> tab in the navigation menu. Select a category (e.g., <em>Curriculum &amp; Syllabus Question</em> or <em>Bug Report</em>), write your message, and submit.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">2</span>
          <div>
            <strong>Direct Email Replies:</strong> Your ticket is immediately logged with a tracking number (e.g., <code>TKT-1042</code>) and delivered to <strong>kidsstudytracker@gmail.com</strong>. Our team replies directly to your verified parent email address.
          </div>
        </div>
        <div class="help-step-item">
          <span class="help-step-num">3</span>
          <div>
            <strong>Live Ticket Tracking:</strong> View the live status (<code>🟢 Open</code> or <code>✅ Resolved</code>) of all your past requests in the <strong>"My Recent Requests"</strong> section of the support page.
          </div>
        </div>
      </div>

      <div style="margin-top: 14px;">
        <button class="btn btn-outline-primary" style="padding: 6px 14px; font-size: 12px; font-weight: 700;" onclick="switchTab('support')">
          🎧 Open Contact Support Tab
        </button>
      </div>
    </div>

    <!-- Topic 8: Frequently Asked Questions (FAQ) -->
    <div class="help-topic-card">
      <div class="help-topic-header">
        <span style="font-size: 22px;">❓</span>
        <h3 class="help-topic-title">8. Frequently Asked Questions (FAQ)</h3>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: How do I contact support or report an issue?</div>
        <div class="help-faq-a">A: Click the <strong>"🎧 Contact Support"</strong> tab in the navigation menu. Select an inquiry category, type your question, and submit. Our support team will reply directly to your registered email address from <code>kidsstudytracker@gmail.com</code>.</div>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: Why is a parent email address required?</div>
        <div class="help-faq-a">A: The parent email address ensures family workspace security, verifies legitimate account registration, and allows our support team to respond directly to your help inquiries.</div>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: What if my child forgets their 4-digit PIN?</div>
        <div class="help-faq-a">A: Parents can easily view and change any child's PIN at any time. Go to the Parent Dashboard, choose the child from the topbar, click <strong>"✏️ Edit Profile"</strong> on their banner, enter a new 4-digit PIN, and save.</div>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: Can both father and mother access the tracker from separate phones?</div>
        <div class="help-faq-a">A: Yes! Both parents can sign in using the same <strong>Family Code</strong> and <strong>Parent PIN</strong> on their phones. All updates synchronize in real time through Google Firebase cloud sync.</div>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: How do I change the color theme?</div>
        <div class="help-faq-a">A: Click the <strong>"🎨 Theme"</strong> button in the top bar. You can choose from 6 beautiful color palettes: Classic Indigo, Emerald Forest, Sunset Amber, Ocean Breeze, Sweet Candy, or Midnight Dark.</div>
      </div>

      <div class="help-faq-item">
        <div class="help-faq-q">Q: How can I back up my family's records?</div>
        <div class="help-faq-a">A: Go to <strong>"Curriculum &amp; Categories"</strong> ➡️ <em>Section 3: Local Backup</em>. Click <strong>"💾 Download Backup (.json)"</strong> to save an offline copy of all tasks, student profiles, and reward records.</div>
      </div>
    </div>
  `;
}

// ==========================================
// PARENT CONTACT SUPPORT & HELP DESK TAB
// ==========================================
function renderParentSupportTab() {
  const currentFamily = store.getCurrentFamily();
  const currentUser = store.getCurrentUser();
  const parentEmail = currentFamily ? (currentFamily.parentEmail || (currentUser ? currentUser.email : '') || '') : '';
  const familyTickets = currentFamily ? store.getSupportTicketsForFamily(currentFamily.id) : [];

  return `
    <!-- Support Hero Card -->
    <div class="card" style="background: linear-gradient(135deg, #4338ca 0%, #6d28d9 100%); color: #ffffff; padding: 24px 20px; border-radius: var(--radius-md); margin-bottom: 20px; box-shadow: var(--shadow-md);">
      <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; opacity: 0.9;">Direct Help Desk &amp; Inquiries</div>
      <h2 style="font-size: 22px; font-weight: 800; margin: 4px 0 8px; color: #ffffff;">🎧 Contact Support &amp; Feedback</h2>
      <p style="font-size: 13px; margin: 0; opacity: 0.95; line-height: 1.5; max-width: 650px;">
        Have questions about Kerala/CBSE syllabus routines, point allocations, or spotted an issue? Send us a direct message here and our support team will reply directly to your registered email.
      </p>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px; align-items: start;">
      
      <!-- Contact Support Form Card -->
      <div class="card" style="margin-bottom: 0;">
        <div class="section-head" style="margin-bottom: 14px;">
          <h3 class="section-title">✉️ Send a Support Message</h3>
        </div>

        <!-- Family Summary Pill -->
        <div style="background: var(--bg-surface-alt); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 16px; font-size: 12px; color: var(--text-muted); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
          <div>
            <span>Workspace: <strong>${escapeHtml(currentFamily ? currentFamily.name : 'Your Family')}</strong></span>
            <span style="margin: 0 4px;">•</span>
            <span class="family-code-badge" style="font-size: 11px;">${currentFamily ? currentFamily.code : 'KIDS'}</span>
          </div>
          <div>Parent: <strong>${escapeHtml(currentUser ? currentUser.name : 'Parent')}</strong></div>
        </div>

        <form onsubmit="handleSupportFormSubmit(event)">
          <!-- Reply-To Email Address -->
          <div class="form-group">
            <label class="form-label">Your Email for Replies <span style="color: #dc2626;">*</span></label>
            <input 
              type="email" 
              name="replyEmail" 
              class="form-input" 
              value="${escapeHtml(parentEmail)}" 
              placeholder="e.g. parent@gmail.com" 
              required 
            />
            <small style="color: var(--text-muted); font-size: 11px;">Our support reply will be sent directly to this email address.</small>
          </div>

          <!-- Category Selection -->
          <div class="form-group">
            <label class="form-label">Support Category <span style="color: #dc2626;">*</span></label>
            <select name="category" class="form-select" required>
              <option value="General Inquiry">❓ General Inquiry &amp; Setup Help</option>
              <option value="Syllabus &amp; Subjects">📚 Syllabus &amp; Subjects Question</option>
              <option value="Rewards &amp; Points">⭐ Rewards &amp; Point Calculations</option>
              <option value="Technical Issue">⚙️ App Issue or Bug Report</option>
              <option value="Feature Suggestion">💡 Feature Request &amp; Feedback</option>
            </select>
          </div>

          <!-- Subject Line -->
          <div class="form-group">
            <label class="form-label">Subject / Topic <span style="color: #dc2626;">*</span></label>
            <input 
              type="text" 
              name="subject" 
              class="form-input" 
              placeholder="e.g. Need help assigning Chapter 4 homework" 
              required 
            />
          </div>

          <!-- Message Details -->
          <div class="form-group">
            <label class="form-label">Message Details <span style="color: #dc2626;">*</span></label>
            <textarea 
              name="message" 
              class="form-input" 
              rows="5" 
              placeholder="Please describe your question or issue in detail so we can help you promptly..." 
              required
            ></textarea>
          </div>

          <button type="submit" id="support-submit-btn" class="btn btn-primary" style="width: 100%; padding: 13px; font-size: 15px; font-weight: 700;">
            🚀 Send Support Message ➔
          </button>
        </form>
      </div>

      <!-- Right Column: Official Info & Recent History -->
      <div>
        <!-- Official Support Info Box -->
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
              <a href="javascript:void(0)" onclick="switchTab('help')" style="color: var(--primary); font-weight: 700; text-decoration: none;">Help &amp; User Guide</a> tab for step-by-step instructions.
            </div>
          </div>
        </div>

        <!-- Recent Tickets Submitted by this Family -->
        <div class="card" style="margin-bottom: 0;">
          <h3 style="font-size: 15px; font-weight: 800; color: var(--text-main); margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between;">
            <span>📋 My Recent Requests</span>
            <span class="badge badge-primary" style="font-size: 11px;">${familyTickets.length}</span>
          </h3>

          ${familyTickets.length === 0 ? `
            <div style="text-align: center; padding: 24px 10px; color: var(--text-muted); font-size: 13px;">
              <div style="font-size: 28px; margin-bottom: 6px;">📬</div>
              No support requests submitted yet. Use the form to reach out to our team whenever you need help!
            </div>
          ` : `
            <div style="display: flex; flex-direction: column; gap: 10px;">
              ${familyTickets.map(t => `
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

async function handleSupportFormSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const replyEmail = form.replyEmail.value.trim();
  const category = form.category.value;
  const subject = form.subject.value.trim();
  const message = form.message.value.trim();

  const currentFamily = store.getCurrentFamily();
  const currentUser = store.getCurrentUser();

  if (!replyEmail || !replyEmail.includes('@')) {
    showToast('Please enter a valid email address for replies.', 'warning');
    return;
  }

  const submitBtn = document.getElementById('support-submit-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '⏳ Sending Message...';
  }

  const ticketNumber = 'TKT-' + Math.floor(1000 + Math.random() * 9000);
  const ticketId = 'tkt_' + Date.now();
  const ticket = {
    id: ticketId,
    ticketNumber: ticketNumber,
    familyId: currentFamily ? currentFamily.id : null,
    familyName: currentFamily ? currentFamily.name : 'Unknown Family',
    familyCode: currentFamily ? currentFamily.code : 'N/A',
    parentName: currentUser ? currentUser.name : 'Parent',
    replyEmail: replyEmail,
    category: category,
    subject: subject,
    message: message,
    status: 'open',
    createdAt: new Date().toISOString()
  };

  // 1. Save ticket in store & Cloud Firestore
  store.addSupportTicket(ticket);

  // 2. Dispatch email to kidsstudytracker@gmail.com via FormSubmit endpoint
  try {
    const emailPayload = {
      _subject: `[KST Support ${ticketNumber}] ${category}: ${subject}`,
      name: `${currentUser ? currentUser.name : 'Parent'} (${currentFamily ? currentFamily.name : ''} - ${currentFamily ? currentFamily.code : ''})`,
      email: replyEmail,
      family_code: currentFamily ? currentFamily.code : 'N/A',
      category: category,
      message: `TICKET: ${ticketNumber}\nFAMILY: ${currentFamily ? currentFamily.name : ''} (${currentFamily ? currentFamily.code : ''})\nPARENT: ${currentUser ? currentUser.name : ''}\nREPLY TO: ${replyEmail}\nCATEGORY: ${category}\n\nMESSAGE:\n${message}`,
      _captcha: "false"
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
