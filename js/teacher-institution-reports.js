/**
 * Kids Study Tracker - Institution Admin Printable Reports Module
 * - 1. School & Class Summary Report
 * - 2. Student-Wise Consolidated Report (All or by Classroom)
 * - 3. Teacher Performance Report
 */

var instReportType = 'school_summary'; // 'school_summary' | 'student_consolidated' | 'teacher_performance'
var instReportPeriod = 'this_week';    // 'this_week' | 'this_month' | 'all_time'
var instReportClassFilter = 'all';

function setInstReportType(type) {
  instReportType = type || 'school_summary';
  renderApp();
}

function setInstReportPeriod(period) {
  instReportPeriod = period || 'this_week';
  renderApp();
}

function setInstReportClassFilter(clsId) {
  instReportClassFilter = clsId || 'all';
  renderApp();
}

function printInstitutionReport() {
  window.print();
}

function getInstReportPeriodLabel(period) {
  if (period === 'this_week') return 'This Week';
  if (period === 'this_month') return 'This Month';
  return 'All Time';
}

function renderInstReportTable(headers, rows, emptyMsg) {
  if (!rows || rows.length === 0) {
    return uiEmptyState(emptyMsg || 'No records found for this period.', 'border:1px dashed var(--border-color);border-radius:10px;');
  }
  const thead = `<thead><tr>${headers.map(h =>
    `<th style="text-align:left;padding:9px 10px;border-bottom:2px solid var(--border-color);font-size:11.5px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">${escapeHtml(h)}</th>`
  ).join('')}</tr></thead>`;
  const tbody = `<tbody>${rows.map((cells, idx) =>
    `<tr style="background:${idx % 2 === 0 ? 'transparent' : 'var(--bg-surface-alt)'};">${cells.map(c =>
      `<td style="padding:8px 10px;border-bottom:1px solid var(--border-color);font-size:12.5px;color:var(--text-main);">${c}</td>`
    ).join('')}</tr>`
  ).join('')}</tbody>`;
  return `<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;">${thead}${tbody}</table></div>`;
}

function renderInstAdminReportsSection(ctx) {
  const { inst, teachers, activeClassrooms, activeEnrollments, weeklyPct, rankedClasses, teacherStatsList, studentStatsList } = ctx;

  const controlsBar = uiTag('div', { className: 'card no-print', style: 'padding:14px 16px;margin-bottom:14px;display:flex;flex-direction:column;gap:10px;' }, [
    uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;' }, [
      uiTag('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;' }, [
        ['school_summary', '🏫 School & Class Summary'],
        ['student_consolidated', '🎓 Student Consolidated'],
        ['teacher_performance', '👩‍🏫 Teacher Performance']
      ].map(([key, label]) =>
        uiButton({
          label,
          variant: instReportType === key ? 'primary' : 'secondary',
          onclick: `setInstReportType('${key}')`,
          style: 'padding:6px 12px;font-size:12px;font-weight:700;'
        })
      )),
      uiTag('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;' }, [
        uiTag('select', {
          onchange: 'setInstReportPeriod(this.value)',
          style: 'min-height:36px;padding:6px 12px;border:1px solid var(--border-color);border-radius:8px;font-size:12px;font-weight:700;background:var(--bg-surface);color:var(--text-main);line-height:1.35;'
        }, [
          uiTag('option', { value: 'this_week', selected: instReportPeriod === 'this_week' }, '📅 This Week'),
          uiTag('option', { value: 'this_month', selected: instReportPeriod === 'this_month' }, '🗓️ This Month'),
          uiTag('option', { value: 'all_time', selected: instReportPeriod === 'all_time' }, '📚 All Time')
        ]),
        instReportType === 'student_consolidated'
          ? uiTag('select', {
              onchange: 'setInstReportClassFilter(this.value)',
              style: 'min-height:36px;padding:6px 12px;border:1px solid var(--border-color);border-radius:8px;font-size:12px;font-weight:700;background:var(--bg-surface);color:var(--text-main);line-height:1.35;'
            }, [
              uiTag('option', { value: 'all', selected: instReportClassFilter === 'all' }, `🏫 All Classes (${activeClassrooms.length})`),
              ...activeClassrooms.map(c => uiTag('option', { value: c.id, selected: instReportClassFilter === c.id }, escapeHtml(c.name)))
            ])
          : '',
        uiButton({
          label: '🖨️ Print / Save PDF',
          variant: 'primary',
          onclick: 'printInstitutionReport()',
          style: 'height:34px;padding:0 14px;font-size:12px;font-weight:700;'
        })
      ])
    ])
  ]);

  const reportTitles = {
    school_summary: 'School & Class Performance Summary',
    student_consolidated: 'Student-Wise Consolidated Progress Report',
    teacher_performance: 'Teacher Activity & Performance Report'
  };

  let tableHtml = '';
  if (instReportType === 'student_consolidated') {
    const rowsData = studentStatsList
      .filter(ss => instReportClassFilter === 'all' || ss.cls.id === instReportClassFilter)
      .sort((a, b) => b.completionPct - a.completionPct || (a.enrollment.studentName || '').localeCompare(b.enrollment.studentName || ''));
    const rows = rowsData.map(ss => [
      `<strong>${escapeHtml(ss.enrollment.studentName || 'Student')}</strong>`,
      escapeHtml(ss.cls.name),
      escapeHtml(ss.enrollment.parentName || 'Parent'),
      String(ss.assigned),
      `<span style="color:#059669;font-weight:700;">${ss.completed}</span>`,
      `<span style="color:#d97706;font-weight:700;">${ss.pending}</span>`,
      `<strong>${ss.completionPct}%</strong>`,
      `⭐ ${ss.points}`
    ]);
    tableHtml = renderInstReportTable(
      ['Student', 'Classroom', 'Parent', 'Assigned', 'Completed', 'Pending', 'Completion %', 'Points'],
      rows,
      'No student progress records for the selected filter.'
    );
  } else if (instReportType === 'teacher_performance') {
    const workspaces = store.getFamilies();
    const sorted = [...teacherStatsList].sort((a, b) => b.assigned - a.assigned || b.completionPct - a.completionPct);
    const rows = sorted.map(ts => {
      const ws = workspaces.find(f => f.id === ts.teacher.familyId);
      return [
        `<strong>${escapeHtml(ts.teacher.name)}</strong>${ts.teacher.isInstitutionAdmin ? ' <span style="font-size:10px;">👑</span>' : ''}`,
        escapeHtml((ws && ws.code) || 'TCH'),
        String(ts.classCount),
        String(ts.studentCount),
        String(ts.assigned),
        `<span style="color:#059669;font-weight:700;">${ts.reviewed}</span>`,
        `<span style="color:${ts.pendingReview > 0 ? '#d97706' : 'var(--text-muted)'};font-weight:700;">${ts.pendingReview}</span>`,
        `<strong>${ts.completionPct}%</strong>`
      ];
    });
    tableHtml = renderInstReportTable(
      ['Teacher', 'Code', 'Classes', 'Students', 'Assigned', 'Reviewed', 'Pending Review', 'Completion %'],
      rows,
      'No teacher records found in this institution.'
    );
  } else {
    const rows = rankedClasses.map(cs => [
      `<strong>${escapeHtml(cs.cls.name)}</strong>`,
      escapeHtml(cs.cls.code || ''),
      escapeHtml(cs.cls.teacherName || 'Teacher'),
      String(cs.studentCount),
      String(cs.assigned),
      `<span style="color:#059669;font-weight:700;">${cs.completed}</span>`,
      `<span style="color:${cs.submitted > 0 ? '#d97706' : 'var(--text-muted)'};font-weight:700;">${cs.submitted}</span>`,
      `<strong>${cs.completionPct}%</strong>`
    ]);
    tableHtml = renderInstReportTable(
      ['Classroom', 'Code', 'Teacher', 'Students', 'Assigned', 'Completed', 'Pending Review', 'Completion %'],
      rows,
      'No active classrooms found for this institution.'
    );
  }

  const sheetHeader = uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;padding-bottom:12px;margin-bottom:14px;border-bottom:2px solid var(--border-color);' }, [
    uiTag('div', {}, [
      uiTag('h3', { style: 'margin:0;font-size:17px;font-weight:900;color:var(--text-main);' }, `🏛️ ${escapeHtml(inst.name)} ${inst.code ? `(${escapeHtml(inst.code)})` : ''}`),
      uiTag('div', { style: 'font-size:13px;font-weight:700;color:var(--primary);margin-top:3px;' }, reportTitles[instReportType] || 'Institution Report')
    ]),
    uiTag('div', { style: 'text-align:right;font-size:11.5px;color:var(--text-muted);' }, [
      uiTag('div', {}, `Period: <strong>${escapeHtml(getInstReportPeriodLabel(instReportPeriod))}</strong>`),
      uiTag('div', {}, `Generated: ${escapeHtml(new Date().toLocaleDateString())}`),
      uiTag('div', {}, `Teachers: <strong>${teachers.length}</strong> • Classes: <strong>${activeClassrooms.length}</strong> • Students: <strong>${activeEnrollments.length}</strong> • Avg: <strong>${weeklyPct}%</strong>`)
    ])
  ]);

  const printableSheet = uiTag('div', { id: 'inst-print-sheet', className: 'card inst-print-sheet', style: 'padding:18px;' }, [
    sheetHeader,
    tableHtml
  ]);

  return controlsBar + printableSheet;
}
