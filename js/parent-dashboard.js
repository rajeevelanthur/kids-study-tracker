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

function renderParentSidebarNav() {
  const cfg = (typeof MasterDataLoader !== 'undefined') ? MasterDataLoader.getClassroomConfig() : null;
  const showHub = cfg && cfg.featureFlags && cfg.featureFlags.showTeacherHubInParentSidebar === true &&
    typeof isClassroomFeatureEnabled === 'function' && isClassroomFeatureEnabled();

  const sections = [
    {
      title: 'Overview &amp; Tracking',
      marginTop: false,
      items: [
        { tab: 'dashboard', icon: '📊', label: 'Executive Dashboard' },
        { tab: 'tasks', icon: '📋', label: 'Daily Tasks' },
        { tab: 'add', icon: '➕', label: 'Assign Task' },
        { tab: 'report', icon: '📊', label: 'Detailed Reports' },
        { tab: 'reward', icon: '🏆', label: 'Weekend Prize' }
      ]
    },
    {
      title: 'Curriculum &amp; Settings',
      marginTop: true,
      items: [
        { tab: 'settings', icon: '⚙️', label: 'Curriculum &amp; Categories' },
        ...(showHub ? [{ icon: '🏫', label: 'Teacher Hub', onclick: 'isTeacherMode=true; toggleMobileSidebar(false); renderApp();' }] : [])
      ]
    },
    {
      title: 'Documentation &amp; Support',
      marginTop: true,
      items: [
        { tab: 'help', icon: '❓', label: 'Help &amp; User Guide' },
        { tab: 'support', icon: '🎧', label: 'Contact Support' }
      ]
    }
  ];

  return uiTag('nav', { className: 'sidebar-nav' },
    sections.flatMap(sec => [
      uiTag('div', {
        className: 'sidebar-section-title',
        style: sec.marginTop ? 'margin-top: 14px;' : undefined
      }, sec.title),
      ...sec.items.map(item =>
        uiTag('button', {
          className: `nav-item ${item.tab && activeTab === item.tab ? 'active' : ''}`,
          onclick: item.onclick || `switchTab('${item.tab}')`
        }, [
          uiTag('span', { className: 'nav-item-icon' }, item.icon),
          uiTag('span', {}, item.label)
        ])
      )
    ])
  );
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

  const tabRenderers = {
    dashboard: () => renderParentDashboardTab(currentChild),
    tasks: () => renderParentTasksTab(currentChild),
    add: () => renderParentAddTaskTab(currentChild),
    report: () => renderParentDetailedReportsTab(currentChild),
    reward: () => renderParentRewardsTab(currentChild),
    settings: () => renderParentSettingsTab(),
    help: () => renderParentHelpTab(),
    support: () => renderParentSupportTab()
  };
  const tabContent = tabRenderers[activeTab] ? tabRenderers[activeTab]() : '';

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

        ${renderParentSidebarNav()}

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

            ${(() => {
              const q = (typeof store.canAddStudentToFamily === 'function' && currentUser)
                ? store.canAddStudentToFamily(currentUser.familyId)
                : { allowed: true, currentCount: children.length, maxLimit: 5 };
              const titleMsg = q.allowed
                ? `Add a student profile (${q.currentCount}/${q.maxLimit} used)`
                : `Student limit reached (${q.currentCount}/${q.maxLimit})`;
              return `<button type="button" class="btn-add-child-header" onclick="openAddChildModal()" title="${titleMsg}" style="${q.allowed ? '' : 'opacity:0.75;'}">
                <span>${q.allowed ? '➕' : '🔒'}</span> <span>Add Child (${q.currentCount}/${q.maxLimit})</span>
              </button>`;
            })()}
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

function renderParentKpiGrid({ currentWeek, completedCount, totalWeeklyTasks, completionPct, submittedTasks, todayPending, todayCompleted, reward, weeklyPts, targetPts, progressPct }) {
  const parentSubCount = submittedTasks.filter(t => t.source !== 'classroom').length;
  const todayPendingPts = todayPending.reduce((sum, t) => sum + (parseInt(t.points, 10) || 0), 0);

  const completionCard = uiTag('div', { className: 'card kpi-metric-card' }, [
    `<div style="position: relative; width: 50px; height: 50px; flex-shrink: 0;">
      <svg width="50" height="50" viewBox="0 0 60 60" style="transform: rotate(-90deg);">
        <circle cx="30" cy="30" r="24" fill="none" stroke="var(--border-color)" stroke-width="6"></circle>
        <circle cx="30" cy="30" r="24" fill="none" stroke="var(--primary)" stroke-width="6" stroke-dasharray="150.8" stroke-dashoffset="${150.8 * (1 - (completionPct / 100))}" stroke-linecap="round"></circle>
      </svg>
      <div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; color: var(--text-main);">${completionPct}%</div>
    </div>`,
    uiTag('div', { style: 'min-width: 0; flex: 1;' }, [
      uiTag('div', { className: 'kpi-metric-label' }, 'Weekly Completion'),
      uiTag('div', { className: 'kpi-metric-val' }, `${completedCount} of ${totalWeeklyTasks} Done`),
      uiTag('div', { className: 'kpi-metric-sub' }, escapeHtml(currentWeek.displayLabel))
    ])
  ]);

  const approvalCard = uiTag('div', {
    className: 'card kpi-metric-card',
    style: `border-left: 3px solid ${parentSubCount > 0 ? '#9333ea' : 'var(--border-color)'};`
  }, [
    uiTag('div', { style: `width: 42px; height: 42px; border-radius: var(--radius-sm); background: ${parentSubCount > 0 ? '#faf5ff' : 'var(--bg-surface-alt)'}; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;` }, '🔔'),
    uiTag('div', { style: 'flex: 1; min-width: 0; overflow: hidden;' }, [
      uiTag('div', { className: 'kpi-metric-label' }, 'Needs Approval'),
      uiTag('div', { className: 'kpi-metric-val', style: `color: ${parentSubCount > 0 ? '#7e22ce' : 'var(--text-main)'};` }, `${parentSubCount} ${parentSubCount === 1 ? 'Task' : 'Tasks'}`),
      uiTag('div', { className: 'kpi-metric-sub' }, parentSubCount > 0 ? 'Ready for review' : 'No pending reviews')
    ])
  ]);

  const todayCard = uiTag('div', { className: 'card kpi-metric-card' }, [
    uiTag('div', { style: 'width: 42px; height: 42px; border-radius: var(--radius-sm); background: var(--bg-surface-alt); display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;' }, '📅'),
    uiTag('div', { style: 'flex: 1; min-width: 0; overflow: hidden;' }, [
      uiTag('div', { className: 'kpi-metric-label' }, "Today's Focus"),
      uiTag('div', { className: 'kpi-metric-val', style: 'display: flex; align-items: center; gap: 6px; flex-wrap: wrap;' }, [
        uiTag('span', {}, `${todayPending.length} Pending`),
        todayPendingPts > 0
          ? uiTag('span', { style: 'font-size: 11px; font-weight: 800; color: #d97706; background: #fffbeb; border: 1px solid #fde68a; padding: 1px 7px; border-radius: 99px; white-space: nowrap;' }, `⭐ +${todayPendingPts}`)
          : ''
      ]),
      uiTag('div', { className: 'kpi-metric-sub', style: 'color: #16a34a; font-weight: 600;' }, `✓ ${todayCompleted.length} Completed today`)
    ])
  ]);

  const prizeName = reward ? reward.prizeName : 'Weekend Treat';
  const rewardCard = uiTag('div', { className: 'card kpi-metric-card' }, [
    uiTag('div', { style: 'width: 42px; height: 42px; border-radius: var(--radius-sm); background: #fffbeb; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;' }, '🏆'),
    uiTag('div', { style: 'flex: 1; min-width: 0; overflow: hidden;' }, [
      uiTag('div', { className: 'kpi-metric-label' }, 'Weekend Target'),
      uiTag('div', { className: 'kpi-metric-val', style: 'white-space: nowrap; overflow: hidden; text-overflow: ellipsis;', title: prizeName }, escapeHtml(prizeName)),
      uiTag('div', { className: 'kpi-metric-sub', style: 'color: #d97706; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;' }, `⭐ ${weeklyPts} / ${targetPts} pts (${progressPct}%)`)
    ])
  ]);

  return uiTag('div', { className: 'executive-kpi-grid' }, [completionCard, approvalCard, todayCard, rewardCard]);
}

function renderParentPendingApprovalsSection(child, submittedTasks) {
  const parentSubmittedTasks = submittedTasks.filter(t => t.source !== 'classroom');
  const classroomSubmittedTasks = submittedTasks.filter(t => t.source === 'classroom');
  let html = '';

  if (parentSubmittedTasks.length > 0) {
    const header = uiTag('div', { style: 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;' }, [
      uiTag('div', { style: 'display: flex; align-items: center; gap: 8px;' }, [
        uiTag('span', { style: 'font-size: 22px;' }, '📬'),
        uiTag('div', {}, [
          uiTag('h3', { style: 'font-size: 15px; font-weight: 800; color: #6b21a8; margin: 0;' },
            `${escapeHtml(child.name)} Submitted ${parentSubmittedTasks.length} ${parentSubmittedTasks.length === 1 ? 'Task' : 'Tasks'} for Approval!`
          ),
          uiTag('span', { style: 'font-size: 12px; color: #7e22ce;' }, 'Review the completed study work and award reward stars &amp; stickers:')
        ])
      ]),
      uiButton({
        label: 'Open in Task List ➔',
        variant: 'primary',
        onclick: "switchTab('tasks')",
        style: 'background: #9333ea; font-size: 12px; padding: 6px 14px;'
      })
    ]);

    const taskCards = parentSubmittedTasks.map(t =>
      uiTag('div', { className: 'approval-task-card' }, [
        uiTag('div', { className: 'approval-task-left' }, [
          uiTag('span', { style: 'font-size: 22px; flex-shrink: 0;' }, t.subjectIcon || '📚'),
          uiTag('div', { style: 'min-width: 0; flex: 1;' }, [
            uiTag('div', { className: 'approval-task-title' }, escapeHtml(t.title)),
            uiTag('div', { className: 'approval-task-meta' }, [
              uiTag('span', { className: 'approval-subject-badge' }, escapeHtml(t.subjectName)),
              uiTag('span', {}, '•'),
              uiTag('span', {}, `Assigned for: ${formatDisplayDate(t.date)}`)
            ])
          ])
        ]),
        uiTag('div', { className: 'approval-task-actions' }, [
          uiTag('span', { className: 'approval-points-badge' }, `⭐ +${t.points} pts`),
          uiButton({
            label: '✅ Review & Approve',
            variant: 'primary',
            className: 'btn-approval-action',
            onclick: `openParentApproveModal('${t.id}')`
          })
        ])
      ])
    );

    html += uiTag('div', {
      className: 'card',
      style: 'padding: 18px; margin-bottom: 16px; border-radius: var(--radius-md); background: #fdf4ff; border: 1.5px solid #d8b4fe;'
    }, [header, uiTag('div', { style: 'display: flex; flex-direction: column; gap: 8px;' }, taskCards)]);
  }

  if (classroomSubmittedTasks.length > 0) {
    html += uiTag('div', {
      className: 'card',
      style: 'padding: 12px 16px; margin-bottom: 16px; border-radius: var(--radius-md); background: #f5f3ff; border: 1px dashed #c4b5fd; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;'
    }, [
      uiTag('div', { style: 'display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700; color: #5b21b6;' }, [
        uiTag('span', {}, '🏫'),
        `${escapeHtml(child.name)} submitted ${classroomSubmittedTasks.length} classroom ${classroomSubmittedTasks.length === 1 ? 'task' : 'tasks'} — <strong>Awaiting Teacher Approval</strong>`
      ]),
      uiButton({
        label: 'View Status ➔',
        variant: 'secondary',
        onclick: "setParentTaskSourceFilter('tuition'); switchTab('tasks');",
        style: 'font-size: 12px; padding: 5px 12px;'
      })
    ]);
  }

  return html;
}

function renderParentSubjectDistributionCard(child, dashboardAllTasks, allTasks) {
  const hasClassroomSubjectContext = (allTasks || []).some(t => t.source === 'classroom') ||
    (typeof store.isStudentEnrolledInAnyClassroom === 'function' && store.isStudentEnrolledInAnyClassroom(child.id));
  if (!hasClassroomSubjectContext) parentOverviewSubjectSourceFilter = 'all';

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
    if (!subjectMap[key]) subjectMap[key] = { name: key, icon: t.subjectIcon || '📚', total: 0, completed: 0, points: 0 };
    subjectMap[key].total++;
    if (t.status === 'completed') {
      subjectMap[key].completed++;
      subjectMap[key].points += (t.points || 0);
    }
  });
  const subjectList = Object.values(subjectMap).sort((a, b) => b.total - a.total || b.completed - a.completed);

  const SLICE_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#06b6d4', '#ec4899', '#8b5cf6', '#f97316', '#3b82f6', '#14b8a6', '#84cc16'];
  let accumulatedOffset = 0;
  const circumference = 289.027;
  const donutSlicesSvg = subjectList.map((s, idx) => {
    s.color = SLICE_COLORS[idx % SLICE_COLORS.length];
    const sliceLen = distTotalTasks > 0 ? (s.total / distTotalTasks) * circumference : 0;
    const strokeDash = `${sliceLen} ${circumference - sliceLen}`;
    const offset = -accumulatedOffset;
    accumulatedOffset += sliceLen;
    return `<circle cx="65" cy="65" r="46" fill="none" stroke="${s.color}" stroke-width="18" stroke-dasharray="${strokeDash}" stroke-dashoffset="${offset}" style="transition: all 0.4s ease;"></circle>`;
  }).join('');

  const sourceSelect = hasClassroomSubjectContext
    ? uiSelect({
        onchange: 'parentOverviewSubjectSourceFilter=this.value;renderApp();',
        title: 'Filter by Task Source',
        className: '',
        style: 'height: 34px; min-height: 34px; box-sizing: border-box; padding: 0 10px; line-height: 32px; vertical-align: middle; border: 1px solid var(--border-color); border-radius: 99px; font-size: 11.5px; font-weight: 700; font-family: inherit; background: var(--bg-surface-alt); color: var(--text-main); cursor: pointer;',
        value: parentOverviewSubjectSourceFilter,
        options: [
          { value: 'all', label: '📋 All Sources' },
          { value: 'home', label: '🏡 Home' },
          { value: 'classroom', label: '🏫 Classroom' }
        ]
      })
    : '';

  const header = uiTag('div', { style: 'display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 12px;' }, [
    uiTag('div', {}, [
      uiTag('h3', { style: 'font-size: 15px; font-weight: 800; color: var(--text-main); margin: 0;' }, '📊 Subject Study Distribution'),
      uiTag('span', { style: 'font-size: 12px; color: var(--text-muted);' }, 'Assigned &amp; completed tasks across subjects this week')
    ]),
    uiTag('div', { style: 'display: flex; align-items: center; gap: 6px; flex-shrink: 0;' }, [
      sourceSelect,
      uiTag('span', { style: 'height: 34px; box-sizing: border-box; display: inline-flex; align-items: center; font-size: 11.5px; font-weight: 800; color: var(--primary); background: var(--primary-light); padding: 0 10px; border-radius: 99px; white-space: nowrap;' }, `${distTotalTasks} Total`)
    ])
  ]);

  const srcText = parentOverviewSubjectSourceFilter === 'classroom' ? 'classroom' : (parentOverviewSubjectSourceFilter === 'home' ? 'home' : 'study');
  const body = distTotalTasks === 0
    ? uiTag('div', { style: 'text-align: center; padding: 28px 12px; background: var(--bg-surface-alt); border-radius: var(--radius-sm); border: 1px dashed var(--border-color); font-size: 13px; color: var(--text-muted);' },
        `No ${srcText} tasks assigned for ${escapeHtml(child.name)} yet this week.`
      )
    : uiTag('div', { style: 'display: flex; align-items: center; justify-content: space-around; flex-wrap: wrap; gap: 16px; padding: 4px 0;' }, [
        `<div style="position: relative; width: 120px; height: 120px; flex-shrink: 0;">
          <svg width="120" height="120" viewBox="0 0 130 130" style="transform: rotate(-90deg);">
            <circle cx="65" cy="65" r="46" fill="none" stroke="var(--border-color)" stroke-width="18"></circle>
            ${donutSlicesSvg}
          </svg>
          <div style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none;">
            <span style="font-size: 18px; font-weight: 800; color: var(--text-main); line-height: 1;">${distCompletedCount} / ${distTotalTasks}</span>
            <span style="font-size: 9.5px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-top: 2px;">Completed</span>
          </div>
        </div>`,
        uiTag('div', { style: 'flex: 1; min-width: 170px; max-height: 160px; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; padding-right: 4px;' },
          subjectList.map(s => {
            const pct = distTotalTasks > 0 ? Math.round((s.total / distTotalTasks) * 100) : 0;
            return uiTag('div', { style: 'display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 3px 6px; border-radius: var(--radius-sm); background: var(--bg-surface-alt); min-height: 24px;' }, [
              uiTag('div', { style: 'display: flex; align-items: center; gap: 6px; min-width: 0; flex: 1;' }, [
                uiTag('span', { style: `width: 8px; height: 8px; border-radius: 2px; background: ${s.color}; flex-shrink: 0;` }),
                uiTag('span', { style: 'font-size: 12px;' }, s.icon),
                uiTag('span', { style: 'font-size: 11.5px; font-weight: 600; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;' }, escapeHtml(s.name))
              ]),
              uiTag('span', { style: 'font-size: 11px; font-weight: 700; color: var(--text-muted); flex-shrink: 0;' }, `${s.completed}/${s.total} (${pct}%)`)
            ]);
          })
        )
      ]);

  return uiTag('div', { className: 'card', style: 'padding: 18px; margin: 0; border-radius: var(--radius-md); display: flex; flex-direction: column; justify-content: space-between;' }, [header, body]);
}

function renderParentCurriculumBalanceCard(child, dashboardAllTasks) {
  const assignedSubjectSet = new Set(dashboardAllTasks.map(t => t.subjectName).filter(Boolean));
  const syllabusType = child.syllabus && child.syllabus.includes('CBSE') ? 'cbse' : 'kerala';
  const gradeSubjects = store.getSubjectsForGrade(child.grade || 7, syllabusType) || [];
  const missedSubjects = gradeSubjects.filter(sub => !assignedSubjectSet.has(sub.name));

  const header = uiTag('div', { style: 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;' }, [
    uiTag('div', {}, [
      uiTag('h3', { style: 'font-size: 15px; font-weight: 800; color: var(--text-main); margin: 0;' }, '⚠️ Curriculum Balance &amp; Focus'),
      uiTag('span', { style: 'font-size: 12px; color: var(--text-muted);' }, `${syllabusType === 'cbse' ? 'CBSE' : 'Kerala State'} • Class ${child.grade}`)
    ]),
    uiTag('span', {
      style: `font-size: 11px; font-weight: 700; color: ${missedSubjects.length > 0 ? '#b45309' : '#15803d'}; background: ${missedSubjects.length > 0 ? '#fffbeb' : '#ecfdf5'}; padding: 2px 8px; border-radius: 99px;`
    }, missedSubjects.length > 0 ? `${missedSubjects.length} Unattended` : 'All Covered ✓')
  ]);

  const body = missedSubjects.length > 0
    ? [
        uiTag('div', { style: 'background: #fffbeb; border: 1px dashed #f59e0b; border-radius: var(--radius-sm); padding: 12px; margin-bottom: 12px;' }, [
          uiTag('div', { style: 'font-size: 13px; font-weight: 800; color: #92400e; margin-bottom: 4px;' }, '⚠️ Subjects without tasks this week:'),
          uiTag('div', { style: 'font-size: 12px; color: #b45309; line-height: 1.4; margin-bottom: 8px;' }, `${escapeHtml(child.name)} hasn't received any study assignments for these syllabus subjects:`),
          uiTag('div', { style: 'display: flex; flex-wrap: wrap; gap: 6px;' }, [
            ...missedSubjects.slice(0, 5).map(m =>
              uiTag('span', { style: 'background: #ffffff; border: 1px solid #fde68a; color: #78350f; font-size: 11.5px; font-weight: 700; padding: 2px 8px; border-radius: 99px;' }, `${m.icon || '📚'} ${escapeHtml(m.name)}`)
            ),
            missedSubjects.length > 5 ? uiTag('span', { style: 'font-size: 11px; color: #92400e; align-self: center;' }, `+${missedSubjects.length - 5} more`) : ''
          ])
        ]),
        uiButton({
          label: '➕ Assign Study Task for Missed Subjects ➔',
          variant: 'primary',
          onclick: "switchTab('add')",
          style: 'width: 100%; padding: 10px; font-size: 13px; font-weight: 700;'
        })
      ].join('')
    : uiTag('div', { style: 'text-align: center; padding: 24px 12px; background: #ecfdf5; border-radius: var(--radius-sm); border: 1px solid #a7f3d0;' }, [
        uiTag('div', { style: 'font-size: 28px; margin-bottom: 4px;' }, '🎉'),
        uiTag('div', { style: 'font-size: 14px; font-weight: 800; color: #065f46; margin-bottom: 4px;' }, 'Great Curriculum Balance!'),
        uiTag('div', { style: 'font-size: 12px; color: #047857;' }, `Tasks have been assigned across all prescribed curriculum subjects for ${escapeHtml(child.name)}.`)
      ]);

  return uiTag('div', { className: 'card', style: 'padding: 18px; margin: 0; border-radius: var(--radius-md); display: flex; flex-direction: column; justify-content: space-between;' }, [header, body]);
}

function renderParentTeacherReportsWidget(child) {
  const cfgOk = typeof isClassroomFeatureEnabled === 'function' && isClassroomFeatureEnabled();
  const rawReports = (cfgOk && typeof store.getStudentReportsForParent === 'function')
    ? store.getStudentReportsForParent(child.familyId, child.id)
    : [];
  if (rawReports.length === 0) return '';

  const sortedReports = [...rawReports].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  const visibleReports = sortedReports.slice(0, 1);

  return uiTag('div', { className: 'card', style: 'padding:18px;margin-bottom:16px;border-left:4px solid #4f46e5;' }, [
    uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;' }, [
      uiTag('div', { style: 'font-size:15px;font-weight:800;color:var(--text-main);' }, `📄 Teacher Progress Reports (${sortedReports.length})`),
      uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-shrink:0;' }, [
        uiTag('span', { style: 'font-size:11px;font-weight:700;color:#4f46e5;background:#eef2ff;padding:3px 9px;border-radius:99px;white-space:nowrap;' }, 'Classroom Updates'),
        sortedReports.length > 1
          ? uiButton({
              label: `View All (${sortedReports.length}) ➔`,
              variant: 'secondary',
              onclick: "parentDetailedReportSubTab='teacher_cards'; switchTab('report');",
              style: 'height:28px;min-height:28px;padding:0 10px;font-size:11px;font-weight:700;border-radius:99px;white-space:nowrap;'
            })
          : ''
      ])
    ]),
    uiTag('div', { style: 'display:flex;flex-direction:column;gap:10px;' },
      visibleReports.map((r, idx) => renderParentTeacherReportCard(r, idx === 0))
    )
  ]);
}

function renderParentDashboardTab(child) {
  if (!child) {
    return uiTag('div', { className: 'empty-state', style: 'padding: 60px 20px; text-align: center;' }, [
      uiTag('div', { style: 'font-size: 50px; margin-bottom: 12px;' }, '👨‍👩‍👧‍👦'),
      uiTag('h3', { style: 'font-size: 18px; font-weight: 800; color: var(--text-main); margin-bottom: 6px;' }, 'Welcome to Parent Executive Dashboard!'),
      uiTag('p', { style: 'font-size: 13.5px; color: var(--text-muted); max-width: 440px; margin: 0 auto 16px;' }, "Add your children's profiles to assign study tasks, monitor subject balance, and celebrate weekly achievements."),
      uiButton({
        label: '➕ Add First Child Profile',
        variant: 'primary',
        onclick: 'openAddChildModal()',
        style: 'padding: 10px 24px; font-weight: 700;'
      })
    ]);
  }

  const taskData = getChildWeeklyTaskData(child.id);
  const { currentWeek, activeTasks, completedThisWeekTasks, dashboardAllTasks, submittedTasks, allTasks } = taskData;
  const reward = store.getRewardForChild(child.id);
  const weeklyPts = child.weeklyPoints || 0;
  const targetPts = reward ? reward.targetPoints : 100;
  const progressPct = Math.min(100, Math.round((weeklyPts / targetPts) * 100));
  const totalWeeklyTasks = dashboardAllTasks.length;
  const completedCount = completedThisWeekTasks.length;
  const completionPct = totalWeeklyTasks > 0 ? Math.round((completedCount / totalWeeklyTasks) * 100) : 0;

  const todayTasks = (allTasks || []).filter(t => t.date === TODAY_STR);
  const todayCompleted = todayTasks.filter(t => t.status === 'completed');
  const todayPending = todayTasks.filter(t => t.status !== 'completed');

  const quickNav = uiTag('div', { style: 'display: flex; gap: 10px; flex-wrap: wrap;' }, [
    uiButton({
      html: '<span>📋 View Daily Tasks List</span> <span>➔</span>',
      variant: 'primary',
      onclick: "switchTab('tasks')",
      style: 'flex: 1; min-width: 180px; padding: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 6px;'
    }),
    uiButton({
      html: '<span>➕ Assign New Task</span>',
      variant: 'outline-primary',
      onclick: "switchTab('add')",
      style: 'flex: 1; min-width: 180px; padding: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 6px;'
    }),
    uiButton({
      html: '<span>📊 Academic Performance Report</span>',
      variant: 'outline-primary',
      onclick: "switchTab('report')",
      style: 'flex: 1; min-width: 180px; padding: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 6px;'
    })
  ]);

  return [
    renderParentKpiGrid({ currentWeek, completedCount, totalWeeklyTasks, completionPct, submittedTasks, todayPending, todayCompleted, reward, weeklyPts, targetPts, progressPct }),
    renderParentEnrolledClassroomsStrip(child, activeTasks),
    renderParentPendingApprovalsSection(child, submittedTasks),
    uiTag('div', { style: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; margin-bottom: 20px;' }, [
      renderParentSubjectDistributionCard(child, dashboardAllTasks, allTasks),
      renderParentCurriculumBalanceCard(child, dashboardAllTasks)
    ]),
    renderParentClassroomNoticesWidget(child),
    renderParentTeacherReportsWidget(child),
    quickNav
  ].join('');
}
