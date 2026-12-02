/**
 * Kids Study Tracker - Teacher Reports Center, CSV Exports & WhatsApp Summary
 * Extracted from teacher-dashboard.js for modularity
 */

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
