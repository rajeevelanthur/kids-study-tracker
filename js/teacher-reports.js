/**
 * Kids Study Tracker - Teacher Reports Center, CSV Exports & WhatsApp Summary
 * Function-oriented UI built with ui-kit.js
 */

var teacherReportPriorityFilter = 'all';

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

  downloadCsvRows(`${cls.code || 'classroom'}_report.csv`, rows);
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
  if (teacherReportPriorityFilter !== 'all' && typeof normalizeTaskPriority === 'function') {
    list = list.filter(t => normalizeTaskPriority(t.priority) === teacherReportPriorityFilter);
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
    const rows = [['Due Date', 'Student', 'Subject', 'Task Title', 'Description', 'Category', 'Priority', 'Points', 'Status', 'Teacher Remarks']];
    filteredTasks.forEach(t => {
      const st = store.getUserById(t.childId);
      const prio = (typeof normalizeTaskPriority === 'function' ? normalizeTaskPriority(t.priority) : (t.priority || 'medium'));
      rows.push([
        t.date || '',
        st ? st.name : 'Student',
        t.subjectName || '',
        t.title || '',
        t.description || '',
        t.taskTypeName || t.category || '',
        prio.charAt(0).toUpperCase() + prio.slice(1),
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
  const rows = [['Task Title', 'Subject', 'Category', 'Priority', 'Due Date', 'Points', 'Assigned', 'Completed', 'Review', 'Pending', 'Completion %']];

  groups.forEach(g => {
    const t = g.sample;
    const pct = g.total > 0 ? Math.round((g.completed / g.total) * 100) : 0;
    const prio = (typeof normalizeTaskPriority === 'function' ? normalizeTaskPriority(t.priority) : (t.priority || 'medium'));
    rows.push([
      t.title,
      t.subjectName || '',
      t.taskTypeName || t.category || '',
      prio.charAt(0).toUpperCase() + prio.slice(1),
      t.date || '',
      t.points || 10,
      g.total,
      g.completed,
      g.submitted,
      g.pending,
      `${pct}%`
    ]);
  });

  downloadCsvRows(`${cls.code || 'classroom'}_tasks_report.csv`, rows);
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

function renderReportTable(headers, rowsHtml) {
  return uiTag('div', { className: 'report-table-wrapper' },
    uiTag('table', { className: 'report-table' }, [
      uiTag('thead', {}, uiTag('tr', {}, headers.map(h => uiTag('th', {}, h)))),
      uiTag('tbody', {}, rowsHtml)
    ])
  );
}

function renderClassroomReportKpiStrip({ total, done, periodPct, pendingAndReview, totalEarnedPts }) {
  const cards = [
    { label: 'MATCHING TASKS', valHtml: String(total), border: 'var(--border-color)', bg: 'var(--bg-surface-alt)', lblColor: 'var(--text-muted)', valColor: 'var(--text-main)' },
    { label: 'COMPLETED', valHtml: `${done} <span style="font-size:13px;font-weight:700;">(${periodPct}%)</span>`, border: '#a7f3d0', bg: '#ecfdf5', lblColor: '#059669', valColor: '#059669' },
    { label: 'PENDING / REVIEW', valHtml: String(pendingAndReview), border: '#fde68a', bg: '#fffbeb', lblColor: '#b45309', valColor: '#b45309' },
    { label: 'POINTS EARNED', valHtml: `⭐ ${totalEarnedPts}`, border: '#c7d2fe', bg: '#eef2ff', lblColor: '#4f46e5', valColor: '#4f46e5' }
  ];

  return uiTag('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;' },
    cards.map(c =>
      uiTag('div', { style: `padding:14px 16px;border-radius:12px;border:1px solid ${c.border};background:${c.bg};` }, [
        uiTag('div', { style: `font-size:10.5px;color:${c.lblColor};font-weight:800;letter-spacing:0.4px;` }, c.label),
        uiTag('div', { style: `font-size:20px;font-weight:900;color:${c.valColor};margin-top:4px;` }, c.valHtml)
      ])
    )
  );
}

function renderClassroomReportToolbar(controlStyle) {
  const presets = [
    ['this_week', 'This Week'],
    ['this_month', 'This Month'],
    ['all_time', 'All Time'],
    ['custom', 'Custom']
  ].map(([id, label]) =>
    uiButton({
      label,
      variant: teacherReportDatePreset === id ? 'primary' : 'secondary',
      onclick: `teacherReportDatePreset='${id}';renderApp();`,
      style: 'height:30px;padding:0 11px;font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;'
    })
  );

  const customRange = teacherReportDatePreset === 'custom'
    ? [
        uiTag('input', { type: 'date', value: teacherReportStartDate, onchange: 'teacherReportStartDate=this.value;renderApp();', style: `${controlStyle}width:auto;` }),
        uiTag('span', { style: 'font-size:11.5px;font-weight:700;color:var(--text-muted);' }, 'to'),
        uiTag('input', { type: 'date', value: teacherReportEndDate, onchange: 'teacherReportEndDate=this.value;renderApp();', style: `${controlStyle}width:auto;` })
      ].join('')
    : '';

  const exportBtns = [
    ['⬇️ Export CSV', 'exportActiveClassroomReportCsv()'],
    ['🖨️ Print / PDF', 'window.print()'],
    ['💬 WhatsApp', 'copyClassroomWhatsAppSummary()']
  ].map(([label, onclick]) =>
    uiButton({ label, variant: 'secondary', onclick, style: 'height:34px;padding:0 12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:5px;' })
  );

  return uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;background:var(--bg-surface-alt);padding:10px 14px;border-radius:12px;border:1px solid var(--border-color);' }, [
    uiTag('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;' }, [
      uiTag('div', { style: 'display:inline-flex;flex-wrap:wrap;background:var(--bg-surface);padding:3px;border-radius:9px;border:1px solid var(--border-color);gap:3px;' }, presets),
      customRange
    ]),
    uiTag('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;' }, exportBtns)
  ]);
}

function renderClassroomReportFilterBar(activeStudents, uniqueSubjects, filteredCount, controlStyle) {
  const hasActiveFilter = Boolean(teacherReportStudentFilter || teacherReportSubjectFilter || teacherReportStatusFilter !== 'all' || teacherReportPriorityFilter !== 'all' || teacherReportSearch.trim());

  const studentSel = teacherReportSubTab === 'tasks_log'
    ? uiSelect({
        className: '',
        onchange: 'teacherReportStudentFilter=this.value;renderApp();',
        style: `${controlStyle}min-width:140px;`,
        value: teacherReportStudentFilter,
        options: [{ value: '', label: 'All Students' }, ...activeStudents.map(s => ({ value: s.studentId, label: s.studentName }))]
      })
    : '';

  const subjectSel = uiSelect({
    className: '',
    onchange: 'teacherReportSubjectFilter=this.value;renderApp();',
    style: `${controlStyle}min-width:135px;`,
    value: teacherReportSubjectFilter,
    options: [{ value: '', label: 'All Subjects' }, ...uniqueSubjects.map(sub => ({ value: sub, label: sub }))]
  });

  const statusSel = uiSelect({
    className: '',
    onchange: 'teacherReportStatusFilter=this.value;renderApp();',
    style: `${controlStyle}min-width:135px;`,
    value: teacherReportStatusFilter,
    options: [
      { value: 'all', label: 'All Statuses' },
      { value: 'pending', label: '⏳ Pending' },
      { value: 'submitted', label: '🔔 Submitted' },
      { value: 'completed', label: '✅ Completed' }
    ]
  });

  const prioritySel = uiSelect({
    className: '',
    onchange: 'teacherReportPriorityFilter=this.value;renderApp();',
    style: `${controlStyle}min-width:135px;`,
    value: teacherReportPriorityFilter,
    options: [
      { value: 'all', label: 'All Priorities' },
      { value: 'high', label: '🔴 High' },
      { value: 'medium', label: '🟡 Medium' },
      { value: 'low', label: '🟢 Low' }
    ]
  });

  const searchInp = uiTag('input', {
    id: 'teacher-report-search-input',
    type: 'text',
    value: teacherReportSearch,
    oninput: 'handleTeacherReportSearchInput(this)',
    placeholder: '🔍 Search title or description...',
    style: `${controlStyle}flex:1;min-width:180px;`
  });

  const rowLimitSel = teacherReportSubTab === 'tasks_log'
    ? uiSelect({
        className: '',
        onchange: 'teacherReportRowLimit=Number(this.value);renderApp();',
        style: `${controlStyle}min-width:135px;`,
        value: String(teacherReportRowLimit),
        options: [
          { value: '25', label: 'Show 25 rows' },
          { value: '50', label: 'Show 50 rows' },
          { value: '0', label: `Show All (${filteredCount})` }
        ]
      })
    : '';

  const clearBtn = hasActiveFilter
    ? uiButton({
        label: '✕ Clear',
        variant: 'secondary',
        onclick: "teacherReportStudentFilter='';teacherReportSubjectFilter='';teacherReportStatusFilter='all';teacherReportPriorityFilter='all';teacherReportSearch='';renderApp();",
        style: 'height:36px;padding:0 12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;'
      })
    : '';

  return uiTag('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--bg-surface-alt);padding:10px 12px;border-radius:12px;border:1px solid var(--border-color);' }, [
    studentSel,
    subjectSel,
    statusSel,
    prioritySel,
    searchInp,
    rowLimitSel,
    clearBtn
  ]);
}

function renderClassroomReportTasksLogTable(visibleTasks, filteredTotal) {
  const rowsHtml = visibleTasks.length === 0
    ? uiTag('tr', {}, uiTag('td', { colspan: 8, style: 'text-align:center;padding:20px;color:var(--text-muted);' }, 'No tasks found for the selected filters.'))
    : visibleTasks.map(t => {
        const st = store.getUserById(t.childId);
        const statusHtml = t.status === 'completed'
          ? '<span style="color:#059669;font-weight:700;">✅ Completed</span>'
          : (t.status === 'submitted'
              ? '<span style="color:#6d28d9;font-weight:700;">🔔 Submitted</span>'
              : '<span style="color:#b45309;font-weight:700;">⏳ Pending</span>');
        return uiTag('tr', {}, [
          uiTag('td', { style: 'white-space:nowrap;' }, escapeHtml(t.date || '')),
          uiTag('td', {}, uiTag('strong', {}, escapeHtml(st ? st.name : 'Student'))),
          uiTag('td', { style: 'white-space:nowrap;' }, `${t.subjectIcon || '📚'} ${escapeHtml(t.subjectName || '')}`),
          uiTag('td', { style: 'min-width:200px;' }, [
            uiTag('div', { style: 'font-weight:700;color:var(--text-main);' }, escapeHtml(t.title)),
            t.description ? uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);margin-top:2px;' }, escapeHtml(t.description)) : ''
          ]),
          uiTag('td', {}, escapeHtml(t.taskTypeName || t.category || 'Task')),
          uiTag('td', { style: 'white-space:nowrap;' }, typeof uiTaskPriorityBadge === 'function' ? uiTaskPriorityBadge(t.priority) : escapeHtml(t.priority || 'medium')),
          uiTag('td', {}, uiTag('strong', {}, `⭐ ${t.points || 10}`)),
          uiTag('td', {}, [
            uiTag('div', {}, statusHtml),
            t.teacherRemarks ? uiTag('div', { style: 'font-size:11px;color:var(--text-muted);margin-top:2px;' }, `"${escapeHtml(t.teacherRemarks)}"`) : ''
          ])
        ]);
      }).join('');

  const tableHtml = renderReportTable(['Due Date', 'Student', 'Subject', 'Task Title &amp; Description', 'Category', 'Priority', 'Points', 'Status &amp; Remarks'], rowsHtml);
  const showAllNote = (teacherReportRowLimit > 0 && filteredTotal > teacherReportRowLimit)
    ? uiTag('div', { style: 'text-align:center;font-size:12px;color:var(--text-muted);' }, [
        `Showing ${visibleTasks.length} of ${filteredTotal} tasks. `,
        uiTag('button', {
          type: 'button',
          onclick: 'teacherReportRowLimit=0;renderApp();',
          style: 'background:none;border:none;color:var(--primary);font-weight:700;cursor:pointer;text-decoration:underline;'
        }, 'Show All')
      ])
    : '';

  return tableHtml + showAllNote;
}

function renderClassroomReportStudentsTable(studentRows) {
  const rowsHtml = studentRows.length === 0
    ? uiTag('tr', {}, uiTag('td', { colspan: 10, style: 'text-align:center;padding:20px;color:var(--text-muted);' }, 'No enrolled students yet.'))
    : studentRows.map(s => {
        const badgeColor = s.pct >= 80 ? '#059669' : (s.pct >= 50 ? '#b45309' : '#dc2626');
        return uiTag('tr', {}, [
          uiTag('td', {}, uiTag('strong', {}, `${s.meta.avatar} ${escapeHtml(s.studentName)}`)),
          uiTag('td', {}, `${escapeHtml(s.meta.gradeLabel || '-')}${s.meta.syllabusShort ? ` • ${escapeHtml(s.meta.syllabusShort)}` : ''}`),
          uiTag('td', {}, `${s.meta.familyName ? `${escapeHtml(s.meta.familyName)} • ` : ''}${escapeHtml(s.meta.parentName)}`),
          uiTag('td', {}, String(s.assigned)),
          uiTag('td', { style: 'color:#059669;font-weight:700;' }, String(s.done)),
          uiTag('td', { style: 'color:#6d28d9;font-weight:700;' }, String(s.review)),
          uiTag('td', { style: 'color:#b45309;font-weight:700;' }, String(s.pending)),
          uiTag('td', {}, uiTag('strong', { style: `color:${badgeColor};` }, `${s.pct}%`)),
          uiTag('td', {}, uiTag('strong', {}, `⭐ ${s.pts}`)),
          uiTag('td', {}, uiButton({
            label: '📄 Send Card',
            variant: 'primary',
            onclick: `openSendProgressReportModal('${s.studentId}')`,
            style: 'font-size:11px;padding:4px 8px;white-space:nowrap;'
          }))
        ]);
      }).join('');

  return renderReportTable(['Student', 'Class &amp; Syllabus', 'Family / Parent', 'Assigned', 'Completed', 'Review', 'Pending', 'Completion %', 'Points', 'Action'], rowsHtml);
}

function renderClassroomReportAssignmentsTable(taskGroups) {
  const rowsHtml = taskGroups.length === 0
    ? uiTag('tr', {}, uiTag('td', { colspan: 8, style: 'text-align:center;padding:20px;color:var(--text-muted);' }, 'No assignments found for this filter.'))
    : taskGroups.map(g => {
        const t = g.sample;
        const pct = g.total > 0 ? Math.round((g.completed / g.total) * 100) : 0;
        const pendingNames = g.tasks.filter(item => item.status !== 'completed').map(item => {
          const st = store.getUserById(item.childId);
          return st ? st.name : 'Student';
        });
        const scopeText = g.total === 1 ? 'Individual' : (t.targetScope === 'all' ? `Whole Class (${g.total})` : `${g.total} Students`);
        return uiTag('tr', {}, [
          uiTag('td', { style: 'white-space:nowrap;' }, escapeHtml(t.date || '')),
          uiTag('td', { style: 'white-space:nowrap;' }, `${t.subjectIcon || '📚'} ${escapeHtml(t.subjectName || '')}`),
          uiTag('td', { style: 'min-width:190px;' }, [
            uiTag('div', { style: 'font-weight:700;' }, escapeHtml(t.title)),
            t.description ? uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);margin-top:2px;' }, escapeHtml(t.description)) : ''
          ]),
          uiTag('td', { style: 'white-space:nowrap;' }, typeof uiTaskPriorityBadge === 'function' ? uiTaskPriorityBadge(t.priority) : escapeHtml(t.priority || 'medium')),
          uiTag('td', {}, escapeHtml(scopeText)),
          uiTag('td', {}, uiTag('strong', {}, `${g.completed} / ${g.total}`)),
          uiTag('td', {}, uiTag('strong', { style: `color:${pct >= 80 ? '#059669' : '#b45309'};` }, `${pct}%`)),
          uiTag('td', { style: 'min-width:160px;font-size:12px;' },
            pendingNames.length > 0
              ? uiTag('span', { style: 'color:#b45309;' }, escapeHtml(pendingNames.join(', ')))
              : uiTag('span', { style: 'color:#059669;font-weight:700;' }, '🎉 All Done')
          )
        ]);
      }).join('');

  return renderReportTable(['Due Date', 'Subject', 'Task Title &amp; Description', 'Priority', 'Scope', 'Done / Total', 'Completion %', 'Not Completed By'], rowsHtml);
}

function renderClassroomReportParentCardsTable(reports) {
  const rowsHtml = reports.length === 0
    ? uiTag('tr', {}, uiTag('td', { colspan: 6, style: 'text-align:center;padding:20px;color:var(--text-muted);' }, 'No progress cards published yet.'))
    : reports.map(r => {
        const st = r.stats || {};
        return uiTag('tr', {}, [
          uiTag('td', { style: 'white-space:nowrap;' }, r.createdAt ? r.createdAt.slice(0, 10) : ''),
          uiTag('td', {}, uiTag('strong', {}, escapeHtml(r.studentName))),
          uiTag('td', {}, escapeHtml(r.periodLabel)),
          uiTag('td', {}, st.completedTasks !== undefined ? `${st.completedTasks}/${st.totalTasks} (${st.completionPct}%)` : '-'),
          uiTag('td', { style: 'min-width:200px;' }, `"${escapeHtml(r.remarks)}"`),
          uiTag('td', {}, uiTag('span', { style: `font-weight:700;color:${r.acknowledgedByParent ? '#059669' : '#b45309'};` }, r.acknowledgedByParent ? '✍️ Signed' : '⏳ Awaiting'))
        ]);
      }).join('');

  return uiTag('div', { style: 'display:flex;flex-direction:column;gap:10px;' }, [
    uiTag('div', {}, uiButton({ label: '📄 Publish New Progress Card to Parent', variant: 'primary', onclick: 'openSendProgressReportModal()', style: 'font-size:12px;' })),
    renderReportTable(['Sent Date', 'Student', 'Period', 'Score', 'Teacher Remarks', 'Parent Sign-Off'], rowsHtml)
  ]);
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

  const studentRows = activeStudents.map(s => {
    const stTasks = dateFilteredTasks.filter(t => t.childId === s.studentId);
    const stDone = stTasks.filter(t => t.status === 'completed');
    const stRev = stTasks.filter(t => t.status === 'submitted').length;
    const stPend = stTasks.filter(t => t.status !== 'completed' && t.status !== 'submitted').length;
    const pct = stTasks.length > 0 ? Math.round((stDone.length / stTasks.length) * 100) : 0;
    const pts = stDone.reduce((sum, t) => sum + Number(t.points || 0), 0);
    return { ...s, meta: getEnrollmentDisplayMeta(s), assigned: stTasks.length, done: stDone.length, review: stRev, pending: stPend, pct, pts };
  });

  const taskGroups = getGroupedClassroomAssignments(filteredTasks);
  const controlStyle = 'height:36px;min-height:36px;box-sizing:border-box;padding:6px 12px;line-height:1.35;border:1px solid var(--border-color);border-radius:8px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);vertical-align:middle;';

  const subTabs = [
    ['tasks_log', `📋 Detailed Tasks Log (${filteredTasks.length})`],
    ['students', `🎓 Student-wise (${studentRows.length})`],
    ['assignments', `📝 Assignment Summary (${taskGroups.length})`],
    ['parent_cards', `👨‍👩‍👧 Parent Cards (${reports.length})`]
  ].map(([id, label]) =>
    uiButton({
      label,
      variant: teacherReportSubTab === id ? 'primary' : 'secondary',
      onclick: `teacherReportSubTab='${id}';renderApp();`,
      style: 'height:34px;padding:0 13px;font-size:12px;font-weight:700;white-space:nowrap;display:inline-flex;align-items:center;gap:5px;'
    })
  );

  const subTabBar = uiTag('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;background:var(--bg-surface-alt);padding:5px;border-radius:12px;border:1px solid var(--border-color);' }, subTabs);
  const filterBar = (teacherReportSubTab === 'tasks_log' || teacherReportSubTab === 'assignments')
    ? renderClassroomReportFilterBar(activeStudents, uniqueSubjects, filteredTasks.length, controlStyle)
    : '';

  let tabBody = '';
  if (teacherReportSubTab === 'tasks_log') tabBody = renderClassroomReportTasksLogTable(visibleTasks, filteredTasks.length);
  else if (teacherReportSubTab === 'students') tabBody = renderClassroomReportStudentsTable(studentRows);
  else if (teacherReportSubTab === 'assignments') tabBody = renderClassroomReportAssignmentsTable(taskGroups);
  else tabBody = renderClassroomReportParentCardsTable(reports);

  return uiTag('div', { style: 'display:flex;flex-direction:column;gap:16px;' }, [
    renderClassroomReportKpiStrip({
      total: filteredTasks.length,
      done: doneTasks.length,
      periodPct,
      pendingAndReview: pendingTasks.length + reviewTasks.length,
      totalEarnedPts
    }),
    renderClassroomReportToolbar(controlStyle),
    subTabBar,
    filterBar,
    tabBody
  ]);
}
