/**
 * Kids Study Tracker - Parent Detailed Reports & CSV Export
 * Pure data/filtering helpers + function-oriented UI built with ui-kit.js
 */

var reportPriorityFilter = 'all';

function getFilteredParentReportTasks(child) {
  const allTasks = store.getTasksForChild(child.id);
  let filtered = allTasks.filter(t => {
    if (reportStartDate && t.date < reportStartDate) return false;
    if (reportEndDate && t.date > reportEndDate) return false;
    return true;
  });

  if (reportStatusFilter === 'completed') {
    filtered = filtered.filter(t => t.status === 'completed');
  } else if (reportStatusFilter === 'submitted') {
    filtered = filtered.filter(t => t.status === 'submitted');
  } else if (reportStatusFilter === 'pending') {
    filtered = filtered.filter(t => t.status === 'pending');
  } else if (reportStatusFilter === 'overdue') {
    filtered = filtered.filter(t => t.status === 'pending' && t.date < TODAY_STR);
  }

  if (reportSubjectFilter !== 'all') {
    filtered = filtered.filter(t => t.subjectName === reportSubjectFilter);
  }
  if (reportPriorityFilter !== 'all' && typeof normalizeTaskPriority === 'function') {
    filtered = filtered.filter(t => normalizeTaskPriority(t.priority) === reportPriorityFilter);
  }
  return { allTasks, filtered };
}

function computeParentReportMetrics(filtered) {
  const total = filtered.length;
  const completed = filtered.filter(t => t.status === 'completed').length;
  const submitted = filtered.filter(t => t.status === 'submitted').length;
  const pending = filtered.filter(t => t.status === 'pending').length;
  const overdue = filtered.filter(t => t.status === 'pending' && t.date < TODAY_STR).length;
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const pointsEarned = filtered
    .filter(t => t.status === 'completed')
    .reduce((sum, t) => sum + (parseInt(t.points, 10) || 0), 0);
  return { total, completed, submitted, pending, overdue, rate, pointsEarned };
}

function hasParentClassroomContext(childId, allTasks) {
  return allTasks.some(t => t.source === 'classroom') ||
    (typeof store.isStudentEnrolledInAnyClassroom === 'function' && store.isStudentEnrolledInAnyClassroom(childId));
}

function renderParentReportSubTabBar(showTeacherCardsTab, teacherCount) {
  if (!showTeacherCardsTab) return '';
  return uiTag('div', {
    style: 'display: flex; flex-wrap: wrap; gap: 6px; background: var(--bg-surface); padding: 6px; border-radius: 12px; border: 1px solid var(--border-color); margin-bottom: 16px;'
  }, [
    uiButton({
      label: '📋 Task Reports',
      variant: parentDetailedReportSubTab === 'tasks' ? 'primary' : 'secondary',
      onclick: "parentDetailedReportSubTab='tasks';renderApp();",
      style: 'height: 36px; padding: 0 14px; font-size: 12.5px; font-weight: 700;'
    }),
    uiButton({
      label: `📄 Teacher Progress Cards (${teacherCount})`,
      variant: parentDetailedReportSubTab === 'teacher_cards' ? 'primary' : 'secondary',
      onclick: "parentDetailedReportSubTab='teacher_cards';renderApp();",
      style: 'height: 36px; padding: 0 14px; font-size: 12.5px; font-weight: 700;'
    })
  ]);
}

function renderParentTeacherCardsSection(child, teacherReports, subTabBarHtml) {
  const q = parentReportCardSearch.trim().toLowerCase();
  const anyVisible = teacherReports.some(r => {
    if (!q) return true;
    return `${r.classroomName || ''} ${r.teacherName || ''} ${r.periodLabel || ''} ${r.remarks || ''}`.toLowerCase().includes(q);
  });

  const titleGroup = uiTag('div', {}, [
    uiTag('h3', { style: 'margin: 0; font-size: 16px; font-weight: 800; color: var(--text-main);' }, `📄 Teacher Progress Cards (${teacherReports.length})`),
    uiTag('div', { style: 'font-size: 12px; color: var(--text-muted); margin-top: 2px;' }, `All progress evaluations shared by teachers for ${escapeHtml(child.name)}`)
  ]);

  const searchInput = teacherReports.length > 0
    ? uiTag('input', {
        type: 'text',
        value: parentReportCardSearch,
        oninput: 'filterParentTeacherCardsList(this.value)',
        placeholder: '🔍 Search classroom, teacher, period...',
        style: 'height: 36px; box-sizing: border-box; padding: 0 12px; border: 1px solid var(--border-color); border-radius: 10px; font-size: 12.5px; font-family: inherit; background: var(--bg-surface-alt); color: var(--text-main); min-width: 220px; flex: 1; max-width: 300px;'
      })
    : '';

  const headerRow = uiTag('div', {
    style: 'display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 14px;'
  }, [titleGroup, searchInput]);

  const body = teacherReports.length === 0
    ? uiTag('div', {
        style: 'text-align: center; padding: 28px 16px; color: var(--text-muted); font-size: 13px; border: 1px dashed var(--border-color); border-radius: 12px;'
      }, `No teacher progress cards published for ${escapeHtml(child.name)} yet.`)
    : [
        uiTag('div', {
          id: 'parent-teacher-cards-empty',
          style: `display: ${anyVisible ? 'none' : 'block'}; text-align: center; padding: 20px; color: var(--text-muted); font-size: 13px; border: 1px dashed var(--border-color); border-radius: 12px;`
        }, 'No matching progress cards found.'),
        uiTag('div', { style: 'display: flex; flex-direction: column; gap: 10px;' },
          teacherReports.map((r, idx) => renderParentTeacherReportCard(r, idx === 0))
        )
      ].join('');

  return subTabBarHtml + uiTag('div', {
    className: 'card',
    style: 'padding: 18px; border-left: 4px solid #4f46e5;'
  }, [headerRow, body]);
}

function renderParentReportStatBox(value, label, valueColor) {
  return uiTag('div', {
    className: 'stat-box',
    style: 'background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);'
  }, [
    uiTag('div', { className: 'stat-value', style: `color: ${valueColor};` }, String(value)),
    uiTag('div', { className: 'stat-label', style: 'color: #cbd5e1;' }, label)
  ]);
}

function renderParentReportTaskRow(t, hasClassroomContext) {
  const isComp = t.status === 'completed';
  const isSubmitted = t.status === 'submitted';
  const isOverdue = !isComp && !isSubmitted && t.date < TODAY_STR;
  const isClassroom = t.source === 'classroom';
  const rowBg = isComp ? '#f0fdf4' : (isSubmitted ? '#faf5ff' : (isOverdue ? '#fff5f5' : '#ffffff'));

  const sourceCell = hasClassroomContext
    ? uiTag('td', { style: 'white-space:nowrap;' }, isClassroom
        ? uiTag('span', { style: 'display:inline-flex;align-items:center;gap:4px;background:#ecfdf5;color:#059669;border:1px solid #a7f3d0;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:800;' }, `🏫 ${escapeHtml(t.classroomName || 'Classroom')}`)
        : uiTag('span', { style: 'display:inline-flex;align-items:center;gap:4px;background:#eef2ff;color:#4f46e5;border:1px solid #c7d2fe;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:700;' }, '🏡 Home'))
    : '';

  const statusBadge = isComp
    ? uiTag('span', { className: 'badge-status completed', style: 'white-space:nowrap;' }, '✓ Approved')
    : isSubmitted
      ? uiTag('span', { className: 'badge-status submitted', style: 'white-space:nowrap;' }, '🔔 Awaiting')
      : isOverdue
        ? uiTag('span', { className: 'badge-status overdue', style: 'white-space:nowrap;' }, '⚠️ Overdue')
        : uiTag('span', { className: 'badge-status pending-today', style: 'white-space:nowrap;' }, '⏳ Pending');

  const timelineText = isComp
    ? uiTag('span', { style: 'color: var(--success-dark);' }, (t.completedAt || t.approvedAt) ? `Approved: ${formatDisplayDateTime(t.completedAt || t.approvedAt)}` : 'Completed')
    : isSubmitted
      ? uiTag('span', { style: 'color: #6b21a8;' }, t.submittedAt ? `Submitted: ${formatDisplayDateTime(t.submittedAt)}` : 'Awaiting review')
      : isOverdue
        ? uiTag('span', { style: 'color: var(--danger);' }, `Since ${formatDisplayDate(t.date)}`)
        : uiTag('span', { style: 'color: var(--text-muted);' }, 'Due Today');

  return uiTag('tr', { style: `background: ${rowBg};` }, [
    uiTag('td', { style: 'white-space:nowrap; font-weight:700; color:var(--slate-800);' }, formatDisplayDate(t.date)),
    uiTag('td', { style: 'font-weight:600; white-space:nowrap;' }, `${t.subjectIcon || '📚'} ${escapeHtml(t.subjectName)}`),
    sourceCell,
    uiTag('td', {}, escapeHtml(t.title)),
    uiTag('td', {}, uiTag('span', { className: 'task-type-badge' }, escapeHtml(t.taskTypeName || t.taskType))),
    uiTag('td', { style: 'white-space:nowrap;' }, typeof uiTaskPriorityBadge === 'function' ? uiTaskPriorityBadge(t.priority) : escapeHtml(t.priority || 'medium')),
    uiTag('td', {}, uiTag('strong', {}, `⭐ ${t.points}`)),
    uiTag('td', { style: 'white-space:nowrap;' }, statusBadge),
    uiTag('td', { style: 'white-space:nowrap; font-size: 11.5px; font-weight: 600;' }, timelineText)
  ]);
}

function renderParentDetailedReportsTab(child) {
  if (!child) {
    return uiTag('div', { className: 'empty-state' }, [
      uiTag('div', { className: 'empty-state-icon' }, '📊'),
      uiTag('div', { className: 'empty-state-title' }, 'No child profile selected'),
      uiTag('p', {}, 'Please select or add a student profile to view academic performance reports.')
    ]);
  }

  const cfgOk = typeof isClassroomFeatureEnabled === 'function' && isClassroomFeatureEnabled();
  const teacherReports = (cfgOk && typeof store.getStudentReportsForParent === 'function')
    ? [...store.getStudentReportsForParent(child.familyId, child.id)].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    : [];
  const showTeacherCardsTab = teacherReports.length > 0 ||
    (typeof store.isStudentEnrolledInAnyClassroom === 'function' && store.isStudentEnrolledInAnyClassroom(child.id));
  if (!showTeacherCardsTab) parentDetailedReportSubTab = 'tasks';

  const subTabBarHtml = renderParentReportSubTabBar(showTeacherCardsTab, teacherReports.length);
  if (parentDetailedReportSubTab === 'teacher_cards' && showTeacherCardsTab) {
    return renderParentTeacherCardsSection(child, teacherReports, subTabBarHtml);
  }

  const { allTasks, filtered } = getFilteredParentReportTasks(child);
  const subjects = store.getSubjectsForGrade(child.grade, child.syllabus);
  const { total, completed, submitted, overdue, rate, pointsEarned } = computeParentReportMetrics(filtered);
  const hasClassroomContext = hasParentClassroomContext(child.id, allTasks);

  const heroHeader = uiTag('div', { className: 'report-hero-header' }, [
    uiTag('div', { className: 'report-hero-top' }, [
      uiTag('div', {}, [
        uiTag('div', { style: 'font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; opacity: 0.8;' }, 'Academic Performance Report'),
        uiTag('h2', { className: 'report-hero-title' }, escapeHtml(child.name)),
        uiTag('div', { className: 'report-hero-sub' }, `Standard ${escapeHtml(child.grade)} • ${escapeHtml(child.syllabus || 'Kerala State Syllabus')}`)
      ]),
      uiTag('div', { style: 'display: flex; gap: 8px; flex-wrap: wrap;' }, [
        uiButton({
          label: '📥 Export to CSV',
          variant: 'outline-primary',
          onclick: `exportReportsCSV('${child.id}')`,
          title: 'Download Excel/CSV Spreadsheet',
          style: 'background: rgba(255,255,255,0.15); color: #ffffff; border-color: rgba(255,255,255,0.4); width: auto;'
        }),
        uiButton({
          label: '🖨️ Print Report',
          variant: 'outline-primary',
          onclick: 'window.print()',
          title: 'Print or save as PDF',
          style: 'background: rgba(255,255,255,0.15); color: #ffffff; border-color: rgba(255,255,255,0.4); width: auto;'
        })
      ])
    ]),
    uiTag('div', { className: 'stats-grid' }, [
      renderParentReportStatBox(total, 'Total Tasks', '#ffffff'),
      renderParentReportStatBox(completed, 'Approved / Done', '#34d399'),
      renderParentReportStatBox(submitted, 'Awaiting Approval', '#c084fc'),
      renderParentReportStatBox(overdue, 'Overdue Pending', overdue > 0 ? '#f87171' : '#ffffff'),
      renderParentReportStatBox(`${rate}%`, 'Approved Rate', '#fbbf24'),
      renderParentReportStatBox(`⭐ ${pointsEarned}`, 'Points Earned', '#fbbf24')
    ])
  ]);

  const statusOptions = [
    ['all', 'All Statuses'],
    ['completed', '✅ Approved & Completed Only'],
    ['submitted', '🔔 Awaiting Approval Only'],
    ['pending', '⏳ Pending (Not Submitted)'],
    ['overdue', '⚠️ Overdue Only']
  ].map(([val, lbl]) => uiTag('option', { value: val, selected: reportStatusFilter === val }, lbl));

  const subjectOptions = [
    uiTag('option', { value: 'all', selected: reportSubjectFilter === 'all' }, 'All Subjects'),
    ...subjects.map(s => uiTag('option', { value: s.name, selected: reportSubjectFilter === s.name }, `${s.icon || ''} ${escapeHtml(s.name)}`))
  ];
  const priorityOptions = [
    ['all', 'All Priorities'],
    ['high', '🔴 High Priority'],
    ['medium', '🟡 Medium Priority'],
    ['low', '🟢 Low Priority']
  ].map(([val, lbl]) => uiTag('option', { value: val, selected: reportPriorityFilter === val }, lbl));

  const presetButtons = [
    ['this_week', '📅 This Study Week (Mon–Fri)'],
    ['prev_week', '⏮️ Previous Week'],
    ['this_month', '🗓️ This Month'],
    ['all_time', '📚 All-Time History']
  ].map(([presetKey, label]) => uiTag('button', {
    className: `preset-pill ${reportPreset === presetKey ? 'active' : ''}`,
    onclick: `applyReportDatePreset('${presetKey}')`
  }, label));

  const filtersCard = uiTag('div', { className: 'report-filters-card' }, [
    uiTag('div', { style: 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;' }, [
      uiTag('h4', { style: 'font-size: 14px; font-weight: 700; color: var(--slate-900);' }, '🔍 Filter Report Records'),
      uiButton({
        label: 'Reset Filters',
        variant: '',
        onclick: 'resetReportFilters()',
        style: 'width: auto; padding: 4px 10px; font-size: 12px; background: var(--slate-100); color: var(--slate-700);'
      })
    ]),
    uiTag('div', { className: 'report-filters-grid' }, [
      uiTag('div', { className: 'form-group', style: 'margin-bottom: 0;' }, [
        uiTag('label', { className: 'form-label' }, 'From Date:'),
        uiTag('input', { type: 'date', className: 'form-input', value: reportStartDate, onchange: "handleReportDateChange('start', this.value)" })
      ]),
      uiTag('div', { className: 'form-group', style: 'margin-bottom: 0;' }, [
        uiTag('label', { className: 'form-label' }, 'To Date:'),
        uiTag('input', { type: 'date', className: 'form-input', value: reportEndDate, onchange: "handleReportDateChange('end', this.value)" })
      ]),
      uiTag('div', { className: 'form-group', style: 'margin-bottom: 0;' }, [
        uiTag('label', { className: 'form-label' }, 'Task Status:'),
        uiTag('select', { className: 'form-select', onchange: 'handleReportStatusChange(this.value)' }, statusOptions)
      ]),
      uiTag('div', { className: 'form-group', style: 'margin-bottom: 0;' }, [
        uiTag('label', { className: 'form-label' }, 'Subject:'),
        uiTag('select', { className: 'form-select', onchange: 'handleReportSubjectChange(this.value)' }, subjectOptions)
      ]),
      uiTag('div', { className: 'form-group', style: 'margin-bottom: 0;' }, [
        uiTag('label', { className: 'form-label' }, 'Priority:'),
        uiTag('select', { className: 'form-select', onchange: 'handleReportPriorityChange(this.value)' }, priorityOptions)
      ])
    ]),
    uiTag('div', { className: 'preset-pills-bar' }, [
      uiTag('span', { style: 'font-size: 12px; font-weight: 600; color: var(--text-muted); align-self: center;' }, 'Quick Presets:'),
      ...presetButtons
    ])
  ]);

  const tableHeaders = [
    'Assigned Date', 'Subject',
    hasClassroomContext ? 'Source' : '',
    'Task Instructions', 'Category', 'Priority', 'Points', 'Status', 'Timeline'
  ].filter(Boolean).map(h => uiTag('th', {}, h));

  const tableRows = filtered.length === 0
    ? uiTag('tr', {}, uiTag('td', {
        colspan: hasClassroomContext ? 9 : 8,
        style: 'text-align:center; padding: 28px; color: var(--slate-600);'
      }, 'No tasks found matching the selected filters.'))
    : filtered.map(t => renderParentReportTaskRow(t, hasClassroomContext)).join('');

  const tableCard = uiTag('div', { className: 'card', style: 'padding: 16px;' }, [
    uiTag('div', { style: 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;' },
      uiTag('h4', { style: 'font-size: 15px; font-weight: 700; color: var(--slate-900);' }, `Itemized Task List (${filtered.length} of ${allTasks.length} tasks matching)`)
    ),
    uiTag('div', { className: 'report-table-wrapper' },
      uiTag('table', { className: 'report-table' }, [
        uiTag('thead', {}, uiTag('tr', {}, tableHeaders)),
        uiTag('tbody', {}, tableRows)
      ])
    )
  ]);

  return subTabBarHtml + heroHeader + filtersCard + tableCard;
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

function handleReportPriorityChange(val) {
  reportPriorityFilter = val;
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
  reportPriorityFilter = 'all';
  reportPreset = 'all_time';
  renderApp();
}

function buildParentReportCsvRows(child, allTasks, filtered) {
  const hasClassroomContext = hasParentClassroomContext(child.id, allTasks);
  const headers = hasClassroomContext
    ? ['Task Date', 'Subject', 'Source', 'Category', 'Task Title', 'Priority', 'Points', 'Status', 'Submitted At', 'Approved At']
    : ['Task Date', 'Subject', 'Category', 'Task Title', 'Priority', 'Points', 'Status', 'Submitted At', 'Approved At'];

  const rows = filtered.map(t => {
    const baseRow = [t.date, t.subjectName || ''];
    if (hasClassroomContext) {
      baseRow.push(t.source === 'classroom' ? `Classroom (${t.classroomName || 'Classroom'})` : 'Home');
    }
    const prio = (typeof normalizeTaskPriority === 'function' ? normalizeTaskPriority(t.priority) : (t.priority || 'medium'));
    baseRow.push(
      t.taskTypeName || t.taskType || '',
      t.title || '',
      prio.charAt(0).toUpperCase() + prio.slice(1),
      t.points || 10,
      t.status,
      t.submittedAt || '',
      t.completedAt || t.approvedAt || ''
    );
    return baseRow;
  });

  return [headers, ...rows];
}

function exportReportsCSV(childId) {
  const child = store.getUserById(childId);
  if (!child) return;
  const { allTasks, filtered } = getFilteredParentReportTasks(child);
  const csvRows = buildParentReportCsvRows(child, allTasks, filtered);
  const filename = `Study_Report_${child.name}_Class_${child.grade}_${TODAY_STR}.csv`;

  if (typeof downloadCsvRows === 'function') {
    downloadCsvRows(filename, csvRows);
  } else {
    const csvContent = '\uFEFF' + csvRows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  showToast('Academic report exported to CSV! 📥', 'success');
}
