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
    case 'institution': return '👑 Institution Hub';
    case 'help': return 'Help & User Guide';
    case 'support': return 'Contact Support';
    default: return 'Dashboard & Widgets';
  }
}

function switchTeacherHubTab(tab) {
  activeTeacherTab = tab;
  if (typeof store !== 'undefined' && typeof store.syncCloudForCurrentContext === 'function') {
    store.syncCloudForCurrentContext();
  }
  if (typeof toggleMobileSidebar === 'function') {
    toggleMobileSidebar(false);
  }
  renderApp();
}


function handleTeacherApproveEnrollment(enrollmentId) {
  const res = store.approveEnrollment(enrollmentId);
  if (res && res.quotaError) {
    if (typeof showToast === 'function') showToast(res.quotaError, 'warning');
    return;
  }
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

function renderTeacherSidebarNav({ currentUser, activeStudentsCount, groupedAssignmentsCount, noticesCount, reportsCount, classroomsCount }) {
  const sections = [
    {
      title: 'This Classroom',
      marginTop: false,
      items: [
        { tab: 'overview', icon: '📊', label: 'Dashboard &amp; Widgets' },
        { tab: 'students', icon: '🎓', label: `Students (${activeStudentsCount})` },
        { tab: 'tasks', icon: '📝', label: `Tasks (${groupedAssignmentsCount})` },
        { tab: 'notices', icon: '📢', label: `Notices (${noticesCount})` },
        { tab: 'reports', icon: '📄', label: `Parent Cards (${reportsCount})` },
        { tab: 'analytics', icon: '📈', label: 'Classroom Reports' }
      ]
    },
    {
      title: 'Teacher Account',
      marginTop: true,
      items: [
        { tab: 'classrooms', icon: '🏫', label: `Classrooms (${classroomsCount})` },
        { icon: '➕', label: 'New Classroom', onclick: "if(typeof toggleMobileSidebar==='function')toggleMobileSidebar(false); openCreateClassroomModal();" },
        { icon: '🔑', label: 'Change My PIN', onclick: "if(typeof toggleMobileSidebar==='function')toggleMobileSidebar(false); openTeacherChangePinModal();" },
        { tab: 'help', icon: '❓', label: 'Help &amp; Guide' },
        { tab: 'support', icon: '🎧', label: 'Contact Support' },
        ...(currentUser.role === 'parent' ? [{ icon: '🏡', label: 'Back to Parent View', onclick: "if(typeof toggleMobileSidebar==='function')toggleMobileSidebar(false); exitTeacherMode();" }] : [])
      ]
    },
    ...(currentUser && currentUser.isInstitutionAdmin && (currentUser.adminInstitutionId || currentUser.institutionId) ? [{
      title: 'Institution Admin',
      marginTop: true,
      items: [
        { tab: 'institution', icon: '👑', label: 'Institution Hub' }
      ]
    }] : [])
  ];

  return uiTag('nav', { className: 'sidebar-nav' },
    sections.flatMap(sec => [
      uiTag('div', { className: 'sidebar-section-title', style: sec.marginTop ? 'margin-top: 14px;' : undefined }, sec.title),
      ...sec.items.map(item =>
        uiTag('button', {
          className: `nav-item ${item.tab && activeTeacherTab === item.tab ? 'active' : ''}`,
          onclick: item.onclick || `switchTeacherHubTab('${item.tab}')`
        }, [
          uiTag('span', { className: 'nav-item-icon' }, item.icon),
          uiTag('span', {}, item.label)
        ])
      )
    ])
  );
}

function renderTeacherClassBannerAndKpis({ activeCls, activeStudents, pendingJoins, groupedAssignmentsCount, completionPct, reviewQueue }) {
  const metaParts = [
    activeCls.institution || 'Classroom',
    activeCls.syllabus || 'General',
    (activeCls.grade && activeCls.grade !== 'general') ? `Class ${activeCls.grade}` : '',
    activeCls.subject || ''
  ].filter(Boolean).join(' • ');

  const teacherIdForQuota = activeCls.teacherId || (store.getCurrentUser() && store.getCurrentUser().id);
  const teacherQuota = (teacherIdForQuota && typeof store.getTeacherQuotaStatus === 'function') ? store.getTeacherQuotaStatus(teacherIdForQuota) : null;
  const quotaPillHtml = (teacherQuota && teacherQuota.isFreelancer)
    ? uiTag('div', { style: 'margin-top:6px;display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.28);padding:4px 10px;border-radius:99px;font-size:11px;font-weight:700;' },
        `🆓 Freelancer Plan • Active: ${teacherQuota.activeCount}/${teacherQuota.maxActive} • Archived: ${teacherQuota.archivedCount}/${teacherQuota.maxArchived} • Students: ${activeStudents.length}/${teacherQuota.maxStudents}`
      )
    : '';

  const banner = uiTag('div', {
    style: 'background:var(--banner-gradient);color:#fff;border-radius:16px;padding:16px 18px;margin-bottom:16px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;'
  }, [
    uiTag('div', {}, [
      uiTag('div', { style: 'font-size:11px;text-transform:uppercase;letter-spacing:0.6px;opacity:0.85;font-weight:700;' }, escapeHtml(metaParts)),
      uiTag('h2', { style: 'margin:4px 0;font-size:19px;font-weight:900;' }, escapeHtml(activeCls.name)),
      activeCls.description ? uiTag('div', { style: 'font-size:12.5px;opacity:0.9;' }, escapeHtml(activeCls.description)) : '',
      quotaPillHtml
    ]),
    uiTag('div', { style: 'display:flex;flex-direction:column;align-items:stretch;gap:8px;min-width:230px;' }, [
      uiTag('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:12px;background:rgba(255,255,255,0.14);padding:8px 12px;border-radius:12px;' }, [
        uiTag('div', {}, [
          uiTag('div', { style: 'font-size:10px;text-transform:uppercase;opacity:0.85;line-height:1.2;' }, 'Class Code'),
          uiTag('div', { style: 'font-size:16px;font-weight:900;letter-spacing:1.5px;line-height:1.25;' }, escapeHtml(activeCls.code))
        ]),
        uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-shrink:0;' }, [
          uiButton({ label: '📋 Code', variant: '', onclick: `copyClassroomCode('${activeCls.code}', this)`, title: 'Copy Class Code', style: 'background:var(--bg-surface);color:var(--primary);font-size:11.5px;font-weight:800;padding:6px 10px;display:inline-flex;align-items:center;gap:4px;' }),
          uiButton({ label: '🔗 Link', variant: '', onclick: `copyClassroomJoinLink('${activeCls.code}', this)`, title: 'Copy Join Link', style: 'background:var(--bg-surface);color:var(--primary);font-size:11.5px;font-weight:800;padding:6px 10px;display:inline-flex;align-items:center;gap:4px;' })
        ])
      ]),
      uiTag('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px;' }, [
        uiButton({ label: '✏️ Edit', variant: '', onclick: `openCreateClassroomModal('${activeCls.id}')`, style: 'background:rgba(255,255,255,0.18);color:#fff;font-size:11px;font-weight:700;padding:5px 8px;border:1px solid rgba(255,255,255,0.28);display:inline-flex;align-items:center;justify-content:center;gap:4px;' }),
        uiButton({ label: '📦 Archive', variant: '', onclick: `handleArchiveClassroom('${activeCls.id}')`, style: 'background:rgba(255,255,255,0.18);color:#fff;font-size:11px;font-weight:700;padding:5px 8px;border:1px solid rgba(255,255,255,0.28);display:inline-flex;align-items:center;justify-content:center;gap:4px;' }),
        uiButton({ label: '🗑️ Delete', variant: '', onclick: `handleDeleteClassroom('${activeCls.id}')`, style: 'background:rgba(225,29,72,0.85);color:#fff;font-size:11px;font-weight:700;padding:5px 8px;border:1px solid rgba(255,255,255,0.2);display:inline-flex;align-items:center;justify-content:center;gap:4px;' })
      ])
    ])
  ]);

  const kpiItems = [
    { label: '🎓 Students', val: activeStudents.length, color: 'var(--text-main)', lblColor: 'var(--text-muted)', onclick: "switchTeacherHubTab('students')" },
    { label: '🚪 Requests', val: pendingJoins.length, color: '#b45309', lblColor: '#b45309', leftBorder: '#d97706' },
    { label: '📝 Tasks', val: groupedAssignmentsCount, color: 'var(--text-main)', lblColor: 'var(--text-muted)', onclick: "switchTeacherHubTab('tasks')" },
    { label: '📈 Done', val: `${completionPct}%`, color: '#059669', lblColor: '#059669' },
    { label: '🔔 Review', val: reviewQueue.length, color: '#6d28d9', lblColor: '#6d28d9', leftBorder: '#7c3aed', onclick: "openTeacherTasksWithFilter('active_week','submitted')" }
  ];

  const kpiRow = uiTag('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px;margin-bottom:12px;' },
    kpiItems.map(k =>
      uiTag('div', {
        className: 'card',
        onclick: k.onclick || undefined,
        style: `padding:8px 12px;border-radius:10px;${k.onclick ? 'cursor:pointer;' : ''}${k.leftBorder ? `border-left:3px solid ${k.leftBorder};` : ''}display:flex;align-items:center;justify-content:space-between;gap:6px;`
      }, [
        uiTag('span', { style: `font-size:11px;color:${k.lblColor};font-weight:700;white-space:nowrap;` }, k.label),
        uiTag('strong', { style: `font-size:15px;font-weight:900;color:${k.color};` }, String(k.val))
      ])
    )
  );

  return banner + kpiRow;
}

function renderTeacherOverviewTab({ activeCls, activeStudents, clsTasks, weeklyTaskData, pendingJoins, reviewQueue, topPerformers, needsAttention, reports }) {
  const pendingJoinCards = pendingJoins.length === 0
    ? uiTag('div', { style: 'font-size:12px;color:var(--text-muted);' }, 'No pending join requests.')
    : pendingJoins.map(req => {
        const meta = getEnrollmentDisplayMeta(req);
        return uiTag('div', { style: 'background:#fff;padding:10px;border-radius:10px;border:1px solid #fde68a;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;' }, [
          uiTag('div', { style: 'min-width:160px;' }, [
            uiTag('div', { style: 'display:flex;align-items:center;gap:5px;flex-wrap:wrap;' }, [
              uiTag('span', { style: 'font-size:13px;font-weight:800;' }, `${meta.avatar} ${escapeHtml(req.studentName)}`),
              meta.gradeLabel ? uiTag('span', { style: 'font-size:10px;font-weight:700;background:#eef2ff;color:#4f46e5;padding:1px 6px;border-radius:99px;' }, escapeHtml(meta.gradeLabel)) : '',
              meta.syllabusShort ? uiTag('span', { style: 'font-size:10px;font-weight:700;background:#ecfdf5;color:#059669;padding:1px 6px;border-radius:99px;' }, escapeHtml(meta.syllabusShort)) : ''
            ]),
            uiTag('div', { style: 'font-size:11px;color:var(--text-muted);margin-top:2px;' }, `${meta.familyName ? `🏡 ${escapeHtml(meta.familyName)} • ` : ''}Parent: ${escapeHtml(meta.parentName)}`)
          ]),
          uiTag('div', { style: 'display:flex;gap:5px;align-items:center;' }, [
            uiButton({ label: 'ℹ️ Details', variant: 'secondary', onclick: `openJoinRequestDetailsModal('${req.id}')`, style: 'padding:4px 8px;font-size:11px;', title: 'View Student Details' }),
            uiButton({ label: '✓ Approve', variant: 'primary', onclick: `handleTeacherApproveEnrollment('${req.id}')`, style: 'padding:4px 10px;font-size:11px;' }),
            uiButton({ label: '✕', variant: 'secondary', onclick: `handleTeacherRemoveEnrollment('${req.id}','${escapeHtml(req.studentName)}')`, style: 'padding:4px 8px;font-size:11px;' })
          ])
        ]);
      }).join('');

  const reviewCards = reviewQueue.length === 0
    ? uiTag('div', { style: 'font-size:12px;color:var(--text-muted);' }, 'All submitted homework reviewed!')
    : reviewQueue.map(t => {
        const st = store.getUserById(t.childId);
        return uiTag('div', { style: 'background:#fff;padding:10px;border-radius:10px;border:1px solid #ddd6fe;display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;' }, [
          uiTag('div', {}, [
            uiTag('div', { style: 'font-size:12.5px;font-weight:700;' }, `${escapeHtml(st ? st.name : 'Student')} • ${escapeHtml(t.title)}`),
            uiTag('div', { style: 'font-size:11px;color:var(--text-muted);' }, `⭐ +${t.points || 10} pts`)
          ]),
          uiTag('div', { style: 'display:flex;gap:6px;' }, [
            uiButton({ label: '✓ Approve', variant: 'primary', onclick: `handleTeacherApproveTask('${t.id}')`, style: 'padding:4px 10px;font-size:11px;' }),
            uiButton({ label: '↩️', variant: 'secondary', onclick: `handleTeacherRevisionTask('${t.id}')`, style: 'padding:4px 8px;font-size:11px;' })
          ])
        ]);
      }).join('');

  const topList = topPerformers.length === 0
    ? uiTag('div', { style: 'font-size:11px;color:var(--text-muted);' }, 'No data yet')
    : topPerformers.map((s, i) => uiTag('div', { style: 'display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;' }, [
        uiTag('span', {}, `${i + 1}. ${escapeHtml(s.studentName)}`),
        uiTag('strong', {}, `${s.pts} pts`)
      ])).join('');

  const attentionList = needsAttention.length === 0
    ? uiTag('div', { style: 'font-size:11px;color:var(--text-muted);' }, 'All caught up!')
    : needsAttention.map(s => uiTag('div', { style: 'display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;' }, [
        uiTag('span', {}, escapeHtml(s.studentName)),
        uiTag('span', { style: 'color:#e11d48;font-weight:700;' }, `${s.pendingCount} due`)
      ])).join('');

  const quickNoticeCard = uiTag('div', { style: 'border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:10px;' }, [
    uiTag('div', { style: 'font-size:13px;font-weight:800;' }, '📢 Quick Notice / Material Link'),
    uiTag('form', { onsubmit: 'handlePostTeacherNotice(event)', style: 'display:flex;flex-direction:column;gap:6px;' }, [
      uiTag('input', { id: 'teacher-quick-notice-msg', required: true, placeholder: 'Type class announcement...', style: 'padding:8px 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;' }),
      uiTag('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;' }, [
        uiTag('input', { id: 'teacher-quick-notice-link', type: 'url', placeholder: 'Optional Google Drive link...', style: 'flex:1;min-width:140px;padding:8px 10px;border:1px solid var(--border-color);border-radius:8px;font-size:12px;' }),
        uiTag('select', { id: 'teacher-quick-notice-expiry', name: 'noticeExpiryDays', title: 'Auto-Expire', style: 'width:auto;min-width:86px;min-height:34px;box-sizing:border-box;padding:5px 10px;border:1px solid var(--border-color);border-radius:8px;font-size:11.5px;font-weight:700;background:var(--bg-surface);color:var(--text-main);line-height:1.35;' }, [
          uiTag('option', { value: '1', selected: true }, '⏳ 1d'),
          uiTag('option', { value: '3' }, '⏳ 3d'),
          uiTag('option', { value: '7' }, '⏳ 7d'),
          uiTag('option', { value: '30' }, '⏳ 30d'),
          uiTag('option', { value: '0' }, '♾️ Never')
        ]),
        uiButton({ label: 'Post', type: 'submit', variant: 'primary', style: 'font-size:12px;' })
      ])
    ]),
    uiTag('div', { style: 'border-top:1px solid var(--border-color);padding-top:8px;' }, [
      uiTag('div', { style: 'font-size:12px;font-weight:800;margin-bottom:4px;' }, `👨‍👩‍👧 Parent Report Sign-Offs (${reports.length})`),
      reports.slice(0, 3).map(r =>
        uiTag('span', {
          style: `display:inline-block;margin:2px 4px 2px 0;font-size:11px;padding:3px 8px;border-radius:6px;background:${r.acknowledgedByParent ? '#ecfdf5' : '#fffbeb'};color:${r.acknowledgedByParent ? '#065f46' : '#92400e'};border:1px solid ${r.acknowledgedByParent ? '#a7f3d0' : '#fde68a'};`
        }, `${r.acknowledgedByParent ? '✍️' : '⏳'} ${escapeHtml(r.studentName)}`)
      ).join('') || uiTag('span', { style: 'font-size:11px;color:var(--text-muted);' }, 'No reports sent yet.')
    ])
  ]);

  const grid = uiTag('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;' }, [
    uiTag('div', { style: 'border:1px solid rgba(245,158,11,0.35);background:var(--warning-light);color:var(--text-main);border-radius:12px;padding:14px;' }, [
      uiTag('div', { style: 'font-size:13px;font-weight:800;margin-bottom:8px;color:var(--warning-dark);' }, `🚪 Pending Join Requests (${pendingJoins.length})`),
      pendingJoinCards
    ]),
    uiTag('div', { style: 'border:1px solid rgba(139,92,246,0.35);background:var(--purple-light);color:var(--text-main);border-radius:12px;padding:14px;' }, [
      uiTag('div', { style: 'font-size:13px;font-weight:800;margin-bottom:8px;color:var(--primary);' }, `📥 Homework Review Queue (${reviewQueue.length})`),
      reviewCards
    ]),
    uiTag('div', { style: 'border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:12px;padding:14px;' }, [
      uiTag('div', { style: 'font-size:13px;font-weight:800;margin-bottom:8px;' }, '🏆 Top Performers & Follow-Up'),
      uiTag('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px;' }, [
        uiTag('div', { style: 'background:var(--bg-surface);padding:10px;border-radius:10px;border:1px solid var(--border-color);' }, [
          uiTag('div', { style: 'font-size:10.5px;font-weight:800;color:#059669;margin-bottom:6px;' }, '🌟 TOP PERFORMERS'),
          topList
        ]),
        uiTag('div', { style: 'background:var(--bg-surface);padding:10px;border-radius:10px;border:1px solid var(--border-color);' }, [
          uiTag('div', { style: 'font-size:10.5px;font-weight:800;color:#e11d48;margin-bottom:6px;' }, '⚠️ PENDING WORK'),
          attentionList
        ])
      ])
    ]),
    quickNoticeCard
  ]);

  return renderTeacherInteractiveWidgets(activeCls, activeStudents, clsTasks, weeklyTaskData) + grid;
}

function openTeacherStudentActiveTasks(studentId) {
  teacherTaskViewMode = 'by_student';
  teacherTaskWeekScope = 'active_week';
  teacherTaskStudentFilter = studentId || '';
  teacherTaskStatusFilter = 'all';
  switchTeacherHubTab('tasks');
}

function renderTeacherStudentsTab(activeStudents, filteredStudents, studentStats) {
  const header = uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;' }, [
    uiTag('div', { style: 'display:flex;align-items:center;gap:8px;' }, [
      uiTag('span', { style: 'font-size:15px;font-weight:900;color:var(--text-main);' }, '🎓 Enrolled Students'),
      uiBadge(String(activeStudents.length), 'solid-indigo', { style: 'font-size:11.5px;padding:2px 9px;' })
    ]),
    uiTag('input', {
      type: 'text',
      value: teacherStudentSearch,
      oninput: 'filterTeacherStudentsList(this.value)',
      placeholder: '🔍 Search student or parent...',
      style: 'height:36px;box-sizing:border-box;padding:0 12px;border:1px solid var(--border-color);border-radius:10px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);flex:1;min-width:190px;max-width:280px;'
    })
  ]);

  const emptyBox = uiTag('div', {
    id: 'teacher-students-empty',
    style: `display:${filteredStudents.length === 0 ? 'block' : 'none'};font-size:13px;color:var(--text-muted);padding:20px;text-align:center;border:1px dashed var(--border-color);border-radius:12px;`
  }, 'No enrolled students found.');

  const q = teacherStudentSearch.trim().toLowerCase();
  const cards = activeStudents.map(s => {
    const stStat = studentStats.find(x => x.studentId === s.studentId) || { total: 0, doneCount: 0, activeCount: 0, pts: 0 };
    const stPct = stStat.total > 0 ? Math.round((stStat.doneCount / stStat.total) * 100) : 0;
    const meta = getEnrollmentDisplayMeta(s);
    const searchStr = `${s.studentName || ''} ${s.parentName || ''} ${meta.familyName || ''}`;
    const isVisible = !q || searchStr.toLowerCase().includes(q);
    const activeCnt = stStat.activeCount || 0;

    return uiTag('div', {
      className: 'teacher-student-card t-stu-card',
      'data-search': searchStr,
      style: `display:${isVisible ? 'flex' : 'none'};`
    }, [
      uiTag('div', { className: 't-stu-top' }, [
        uiTag('div', { style: 'display:flex;align-items:center;gap:10px;min-width:0;flex:1;' }, [
          uiTag('div', { className: 't-stu-avatar' }, meta.avatar),
          uiTag('div', { style: 'min-width:0;flex:1;' }, [
            uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
              uiTag('span', { style: 'font-size:14.5px;font-weight:800;color:var(--text-main);line-height:1.2;' }, escapeHtml(s.studentName)),
              meta.gradeLabel ? uiTag('span', { style: 'font-size:10px;font-weight:800;background:#eef2ff;color:#4f46e5;padding:2px 7px;border-radius:99px;white-space:nowrap;' }, escapeHtml(meta.gradeLabel)) : ''
            ]),
            uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' }, `${meta.familyName ? `🏡 ${escapeHtml(meta.familyName)} • ` : ''}${escapeHtml(meta.parentName)}`)
          ])
        ]),
        uiTag('div', { className: 't-stu-metrics' }, [
          uiTag('span', { style: 'font-size:11px;font-weight:800;background:#ecfdf5;color:#059669;border:1px solid #a7f3d0;padding:2px 8px;border-radius:99px;white-space:nowrap;' }, `✓ ${stStat.doneCount}/${stStat.total} (${stPct}%)`),
          uiTag('span', { style: 'font-size:11px;font-weight:800;background:#fffbeb;color:#d97706;border:1px solid #fde68a;padding:2px 8px;border-radius:99px;white-space:nowrap;' }, `⭐ ${stStat.pts} pts`)
        ])
      ]),
      uiTag('div', { className: 't-stu-progress' },
        uiTag('div', { className: 't-stu-progress-fill', style: `width:${stPct}%;` })
      ),
      uiTag('div', { className: 't-stu-actions' }, [
        uiButton({ label: '➕ Assign Task', variant: 'secondary', className: 'btn t-stu-act-btn t-stu-act-primary', onclick: `openAssignClassroomTaskModal('${s.studentId}')` }),
        uiButton({ label: `📋 Active (${activeCnt})`, variant: 'secondary', className: 'btn t-stu-act-btn t-stu-act-active', onclick: `openTeacherStudentActiveTasks('${s.studentId}')`, title: 'View Current Active Tasks' }),
        uiButton({ label: '📄 Report', variant: 'secondary', className: 'btn t-stu-act-btn', onclick: `openSendProgressReportModal('${s.studentId}')` }),
        uiButton({ label: 'ℹ️', variant: 'secondary', className: 'btn t-stu-icon-btn', onclick: `openJoinRequestDetailsModal('${s.id}')`, title: 'Student Details' }),
        uiButton({ label: '🚪', variant: 'secondary', className: 'btn t-stu-icon-btn', style: 'color:#e11d48;', onclick: `handleTeacherRemoveEnrollment('${s.id}','${escapeHtml(s.studentName)}')`, title: 'Remove Student' })
      ])
    ]);
  });

  return uiTag('div', { style: 'display:flex;flex-direction:column;gap:12px;' }, [
    header,
    emptyBox,
    uiTag('div', { className: 't-stu-grid' }, cards)
  ]);
}

function renderTeacherParentCardsTab(reports) {
  const actionRow = uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;' },
    uiTag('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;' }, [
      uiButton({ label: '📄 Publish Progress Report to Parent', variant: 'primary', onclick: 'openSendProgressReportModal()', style: 'font-size:12px;' }),
      uiButton({ label: '⬇️ Export CSV Report', variant: 'secondary', onclick: 'exportClassroomCsv()', style: 'font-size:12px;' })
    ])
  );

  const filterBar = reports.length > 0
    ? uiTag('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:var(--bg-surface-alt);padding:9px 12px;border-radius:12px;border:1px solid var(--border-color);' }, [
        uiTag('input', {
          type: 'text',
          value: teacherParentCardSearch,
          oninput: 'filterTeacherParentCardsList(this.value)',
          placeholder: '🔍 Search student, period, or remarks...',
          style: 'flex:1;min-width:190px;height:36px;box-sizing:border-box;padding:0 12px;border:1px solid var(--border-color);border-radius:9px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);'
        }),
        uiTag('div', { style: 'display:flex;gap:5px;flex-wrap:wrap;' }, [
          { id: 'all', label: `All (${reports.length})` },
          { id: 'awaiting', label: `⏳ Awaiting (${reports.filter(r => !r.acknowledgedByParent).length})` },
          { id: 'signed', label: `✍️ Signed (${reports.filter(r => r.acknowledgedByParent).length})` }
        ].map(f =>
          uiButton({
            label: f.label,
            variant: teacherParentCardStatusFilter === f.id ? 'primary' : 'secondary',
            onclick: `teacherParentCardStatusFilter='${f.id}';renderApp();`,
            style: 'height:32px;padding:0 10px;font-size:11.5px;font-weight:700;border-radius:99px;'
          })
        ))
      ])
    : '';

  let cardsBody = '';
  if (reports.length === 0) {
    cardsBody = uiTag('div', { style: 'font-size:13px;color:var(--text-muted);' }, 'No progress reports published yet.');
  } else {
    const q = teacherParentCardSearch.trim().toLowerCase();
    let anyVisible = false;
    const cardsHtml = reports.map(r => {
      const statusKey = r.acknowledgedByParent ? 'signed' : 'awaiting';
      const searchStr = `${r.studentName || ''} ${r.periodLabel || ''} ${r.remarks || ''}`;
      const matchesStatus = teacherParentCardStatusFilter === 'all' || statusKey === teacherParentCardStatusFilter;
      const matchesSearch = !q || searchStr.toLowerCase().includes(q);
      const isVisible = matchesStatus && matchesSearch;
      if (isVisible) anyVisible = true;

      return uiTag('div', {
        className: 'teacher-parent-card-item',
        'data-status': statusKey,
        'data-search': searchStr,
        style: `border:1px solid var(--border-color);border-radius:12px;padding:12px 14px;display:${isVisible ? 'flex' : 'none'};flex-direction:column;gap:8px;background:var(--bg-surface);`
      }, [
        uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;' }, [
          uiTag('div', { style: 'font-size:14px;font-weight:800;color:var(--text-main);' }, `${escapeHtml(r.studentName)} — ${escapeHtml(r.periodLabel)}`),
          uiTag('span', {
            style: `font-size:11px;font-weight:800;padding:3px 9px;border-radius:99px;background:${r.acknowledgedByParent ? '#ecfdf5' : '#fffbeb'};color:${r.acknowledgedByParent ? '#059669' : '#b45309'};border:1px solid ${r.acknowledgedByParent ? '#a7f3d0' : '#fde68a'};`
          }, r.acknowledgedByParent ? '✍️ Signed by Parent' : '⏳ Awaiting Parent Sign-off')
        ]),
        uiTag('div', { style: 'font-size:12.5px;color:var(--text-muted);line-height:1.45;' }, `"${escapeHtml(r.remarks)}"`),
        !r.acknowledgedByParent
          ? uiTag('div', { style: 'display:flex;justify-content:flex-end;gap:6px;padding-top:8px;border-top:1px solid var(--border-color);' }, [
              uiButton({ label: '✏️ Edit', variant: 'secondary', onclick: `openSendProgressReportModal(null, '${r.id}')`, style: 'height:32px;padding:0 11px;font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;gap:4px;' }),
              uiButton({ label: '🗑️ Delete', variant: 'secondary', onclick: `handleDeleteProgressReport('${r.id}', '${escapeHtml(r.studentName)}')`, style: 'height:32px;padding:0 11px;font-size:11.5px;font-weight:700;color:#dc2626;display:inline-flex;align-items:center;gap:4px;' })
            ])
          : ''
      ]);
    }).join('');

    cardsBody = uiTag('div', {
      id: 'teacher-parent-cards-empty',
      style: `display:${anyVisible ? 'none' : 'block'};font-size:13px;color:var(--text-muted);padding:18px;text-align:center;border:1px dashed var(--border-color);border-radius:12px;`
    }, 'No matching progress cards found.') + cardsHtml;
  }

  return uiTag('div', { style: 'display:flex;flex-direction:column;gap:12px;' }, [actionRow, filterBar, cardsBody]);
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
    return !q || (s.studentName || '').toLowerCase().includes(q) || (s.parentName || '').toLowerCase().includes(q);
  });

  const studentStats = activeStudents.map(s => {
    const stTasks = clsTasks.filter(t => t.childId === s.studentId);
    const stActive = weeklyTaskData.activeTasks.filter(t => t.childId === s.studentId);
    const done = stTasks.filter(t => t.status === 'completed');
    const pending = stActive.filter(t => t.status === 'pending' || t.status === 'overdue');
    const pts = done.reduce((sum, t) => sum + Number(t.points || 0), 0);
    return { ...s, total: stTasks.length, doneCount: done.length, pendingCount: pending.length, activeCount: stActive.length, pts };
  });
  const topPerformers = [...studentStats].sort((a, b) => b.pts - a.pts).slice(0, 3);
  const needsAttention = [...studentStats].filter(s => s.pendingCount > 0).sort((a, b) => b.pendingCount - a.pendingCount).slice(0, 3);

  const currentFamily = store.getCurrentFamily();
  const groupedAssignmentsCount = getGroupedClassroomAssignments(weeklyTaskData.activeTasks).length;

  let mainBody = '';
  if (activeTeacherTab === 'help') mainBody = renderTeacherHelpTab(currentUser, classrooms, activeCls);
  else if (activeTeacherTab === 'support') mainBody = renderTeacherSupportTab(currentUser, activeCls);
  else if (activeTeacherTab === 'classrooms') mainBody = renderTeacherClassroomsDirectory(classrooms, archivedClassrooms, activeCls);
  else if (activeTeacherTab === 'institution' && currentUser.isInstitutionAdmin && typeof renderTeacherInstitutionHub === 'function') mainBody = renderTeacherInstitutionHub(currentUser);
  else if (!activeCls) {
    mainBody = uiTag('div', { className: 'card', style: 'padding:40px 20px;text-align:center;' }, [
      uiTag('div', { style: 'font-size:42px;margin-bottom:10px;' }, '🏫'),
      uiTag('h2', { style: 'margin:0 0 8px;font-size:18px;font-weight:800;' }, 'Create Your First Classroom'),
      uiTag('p', { style: 'color:var(--text-muted);font-size:13.5px;max-width:440px;margin:0 auto 18px;' },
        'Set up a classroom with your syllabus, get a shareable Class Code (CLS-XXX), approve students, and assign tasks with Google Drive links.'
      ),
      uiButton({ label: '➕ Create Classroom', variant: 'primary', onclick: 'openCreateClassroomModal()' })
    ]);
  } else {
    const overviewHeader = activeTeacherTab === 'overview'
      ? renderTeacherClassBannerAndKpis({ activeCls, activeStudents, pendingJoins, groupedAssignmentsCount, completionPct, reviewQueue })
      : '';
    let tabBody = '';
    if (activeTeacherTab === 'overview') {
      tabBody = renderTeacherOverviewTab({ activeCls, activeStudents, clsTasks, weeklyTaskData, pendingJoins, reviewQueue, topPerformers, needsAttention, reports });
    } else if (activeTeacherTab === 'students') {
      tabBody = renderTeacherStudentsTab(activeStudents, filteredStudents, studentStats);
    } else if (activeTeacherTab === 'tasks') {
      tabBody = renderTeacherTasksTab(activeStudents, clsTasks, weeklyTaskData);
    } else if (activeTeacherTab === 'notices') {
      tabBody = renderTeacherNoticesTab(notices);
    } else if (activeTeacherTab === 'analytics') {
      tabBody = renderClassroomReportsCenter(activeCls, activeStudents, clsTasks, reports);
    } else {
      tabBody = renderTeacherParentCardsTab(reports);
    }
    mainBody = overviewHeader + uiTag('div', { className: 'card', style: 'padding:16px;' }, tabBody);
  }

  root.innerHTML = `
    <div class="dashboard-layout">
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="toggleMobileSidebar(false)"></div>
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
            <button type="button" onclick="if(typeof toggleMobileSidebar==='function')toggleMobileSidebar(false); openClassroomSwitcherSheet();" title="Switch Classroom" style="width:100%;text-align:left;padding:9px 11px;border-radius:12px;border:1.5px solid var(--primary);background:var(--primary-light);cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;font-family:inherit;transition:all 0.15s;">
              <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                <span style="font-size:18px;flex-shrink:0;">🏫</span>
                <div style="min-width:0;">
                  <div style="font-size:12.5px;font-weight:800;color:var(--primary-hover);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(activeCls.name)}</div>
                  <div style="font-size:10.5px;font-weight:700;color:var(--primary);">${escapeHtml(activeCls.code)} • ${activeStudents.length} Student${activeStudents.length === 1 ? '' : 's'}</div>
                </div>
              </div>
              <span style="font-size:11px;font-weight:800;color:var(--primary);flex-shrink:0;">▾</span>
            </button>
          </div>
        ` : ''}
        ${renderTeacherSidebarNav({
          currentUser,
          activeStudentsCount: activeStudents.length,
          groupedAssignmentsCount,
          noticesCount: notices.length,
          reportsCount: reports.length,
          classroomsCount: classrooms.length
        })}
        <div class="sidebar-footer">
          <div class="sidebar-user-info">
            <span class="sidebar-avatar">${currentUser.avatar || '🧑‍🏫'}</span>
            <div>
              <div class="sidebar-user-name">${escapeHtml(currentUser.name)}</div>
              <div class="sidebar-user-role">${currentFamily ? escapeHtml(currentFamily.code) : 'Teacher'}</div>
            </div>
          </div>
          <button class="btn-sidebar-signout" onclick="handleSignOut()" title="Sign Out">🚪 Exit</button>
        </div>
      </aside>
      <div class="main-wrapper">
        <header class="topbar" style="padding:10px 16px;">
          <div class="topbar-upper" style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:10px;min-width:160px;flex:1 1 auto;">
              <button class="mobile-menu-btn" onclick="toggleMobileSidebar(true)" title="Open Menu" style="flex-shrink:0;">☰</button>
              <h2 class="page-heading" style="margin:0;font-size:16.5px;font-weight:800;line-height:1.25;color:var(--text-main);">${getTeacherPageHeading(activeTeacherTab)}</h2>
            </div>
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;flex-shrink:0;">
              <button class="btn-theme-pill" onclick="openThemeModal()" title="Switch Color Theme">
                🎨 <span class="theme-btn-text">Theme</span>
              </button>
              <span class="topbar-parent-greeting" style="font-size:10.5px;padding:2px 8px;">👋 ${escapeHtml(currentUser.name)}</span>
              ${typeof CURRENT_ENV_CONFIG !== 'undefined' ? `
                <span class="topbar-env-badge" style="font-size:10.5px;padding:2px 8px;color: ${CURRENT_ENV_CONFIG.color}; background: ${CURRENT_ENV_CONFIG.bgColor}; border: 1px solid ${CURRENT_ENV_CONFIG.borderColor};">${CURRENT_ENV_CONFIG.badge}</span>
              ` : ''}
            </div>
          </div>
          ${activeCls ? `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;padding-top:8px;border-top:1px solid var(--border-color);width:100%;">
              <button type="button" onclick="openClassroomSwitcherSheet()" style="flex:1;min-width:0;max-width:fit-content;background:var(--primary-light);color:var(--primary-hover);border:1px solid var(--primary);border-radius:99px;min-height:32px;padding:4px 11px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:5px;" title="Switch Classroom">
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
        <main class="dashboard-content">${mainBody}</main>
      </div>
    </div>
  `;
}
