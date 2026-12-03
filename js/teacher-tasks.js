/**
 * Kids Study Tracker - Teacher Task Manager Tab
 * Function-oriented UI built with ui-kit.js
 */

function toggleTeacherStudentDropdown(forceState = null) {
  const menu = document.getElementById('teacher-student-dropdown-menu');
  if (!menu) return;
  const shouldOpen = forceState !== null ? forceState : menu.style.display === 'none';
  menu.style.display = shouldOpen ? 'flex' : 'none';
  if (shouldOpen) {
    const search = document.getElementById('teacher-student-dropdown-search');
    if (search) {
      search.value = '';
      filterTeacherStudentDropdown('');
      setTimeout(() => search.focus(), 20);
    }
  }
}

function filterTeacherStudentDropdown(query) {
  filterDomItemsByQuery('.teacher-student-dd-item', query, { dataAttr: 'label' });
}

function selectTeacherStudentFromDropdown(studentId) {
  teacherTaskStudentFilter = studentId || '';
  const menu = document.getElementById('teacher-student-dropdown-menu');
  if (menu) menu.style.display = 'none';
  renderApp();
}

function renderTeacherGroupedAssignmentsList(groupedAssignments) {
  if (groupedAssignments.length === 0) {
    return uiTag('div', { style: 'font-size:13px;color:var(--text-muted);padding:18px;text-align:center;border:1px dashed var(--border-color);border-radius:12px;' }, 'No tasks found in this view.');
  }

  return groupedAssignments.map(g => {
    const t = g.sample;
    const firstSt = store.getUserById(t.childId);
    const scopeLabel = g.total === 1
      ? `👤 ${firstSt ? firstSt.name : '1 Student'} only`
      : (t.targetScope === 'all' ? `👥 Whole Class (${g.total})` : `🎯 ${g.total} Students`);
    const dueBadge = getClassroomDueBadgeHtml({ ...t, status: g.completed === g.total ? 'completed' : 'pending' });

    const leftCol = uiTag('div', {}, [
      uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
        uiTag('span', { style: 'font-size:14px;font-weight:800;color:var(--text-main);' }, `${t.subjectIcon || '📝'} ${escapeHtml(t.title)}`),
        typeof uiTaskPriorityBadge === 'function' ? uiTaskPriorityBadge(t.priority) : '',
        uiTag('span', { style: 'font-size:10.5px;font-weight:700;background:#eef2ff;color:#4f46e5;padding:2px 8px;border-radius:99px;' }, escapeHtml(scopeLabel)),
        dueBadge,
        uiTag('span', { style: 'font-size:11px;font-weight:700;color:#d97706;' }, `⭐ +${t.points || 10} pts`)
      ]),
      t.description ? uiTag('div', { style: 'font-size:12px;color:var(--text-muted);margin-top:3px;' }, escapeHtml(t.description)) : '',
      uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);margin-top:4px;' }, `${escapeHtml(t.subjectName || '')} • ${escapeHtml(t.taskTypeName || t.category || 'Task')} • Due: ${escapeHtml(t.date || '')}`),
      t.attachmentUrl ? uiTag('a', { href: t.attachmentUrl, target: '_blank', rel: 'noopener noreferrer', style: 'font-size:11.5px;color:#4f46e5;font-weight:700;display:inline-block;margin-top:4px;' }, '📎 Open Worksheet Link') : ''
    ]);

    const actions = uiTag('div', { style: 'display:flex;gap:6px;align-items:center;' }, [
      uiButton({ label: `👥 Track & Review (${g.total})`, variant: 'primary', onclick: `openTaskBatchStudentsModal('${g.key}')`, style: 'font-size:11.5px;padding:6px 10px;' }),
      uiButton({ label: '🗑️', variant: 'secondary', onclick: `handleDeleteTaskBatch('${g.key}')`, style: 'font-size:11.5px;padding:6px 8px;color:#dc2626;', title: 'Delete Unfinished Tasks' })
    ]);

    const discussionSample = (g.tasks && g.tasks.find(item => item.status !== 'completed')) || t;
    const footerCounts = uiTag('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:11.5px;font-weight:700;padding-top:6px;border-top:1px solid var(--border-color);' }, [
      uiTag('span', { style: 'color:#059669;' }, `✅ ${g.completed} Done`),
      uiTag('span', { style: 'color:#6d28d9;' }, `🔔 ${g.submitted} Review`),
      uiTag('span', { style: 'color:#b45309;' }, `⏳ ${g.pending} Pending`),
      uiTag('span', { style: 'color:#2563eb;' }, `👍 ${g.likesCount || 0} Like${g.likesCount === 1 ? '' : 's'}`),
      typeof renderTaskCommentPillButton === 'function'
        ? renderTaskCommentPillButton(discussionSample.id, g.commentsCount || 0)
        : uiTag('button', {
            type: 'button',
            onclick: `openTaskCommentsModal('${discussionSample.id}')`,
            style: 'background:var(--bg-surface);color:var(--text-main);border:1px solid var(--border-color);border-radius:99px;padding:3px 10px;font-size:11.5px;font-weight:700;cursor:pointer;font-family:inherit;'
          }, `💬 ${g.commentsCount || 0} Comment${g.commentsCount === 1 ? '' : 's'}`)
    ]);

    return uiTag('div', { style: 'border:1px solid var(--border-color);border-radius:12px;padding:12px 14px;background:var(--bg-surface-alt);display:flex;flex-direction:column;gap:8px;' }, [
      uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:8px;' }, [leftCol, actions]),
      footerCounts
    ]);
  }).join('');
}

function renderTeacherByStudentTasksView({ activeStudents, scopedTasks, weeklyTaskData, studentFilteredTasks }) {
  const selStudentTasks = teacherTaskStudentFilter ? scopedTasks.filter(t => t.childId === teacherTaskStudentFilter) : scopedTasks;
  const selStudentCompletedWeek = teacherTaskStudentFilter
    ? weeklyTaskData.completedThisWeekTasks.filter(t => t.childId === teacherTaskStudentFilter)
    : weeklyTaskData.completedThisWeekTasks;
  const stDone = teacherTaskWeekScope === 'active_week'
    ? selStudentCompletedWeek.length
    : selStudentTasks.filter(t => t.status === 'completed').length;
  const stRev = selStudentTasks.filter(t => t.status === 'submitted').length;
  const stPend = selStudentTasks.filter(t => t.status !== 'completed' && t.status !== 'submitted').length;

  const selectedStudentName = teacherTaskStudentFilter
    ? `🎓 ${((activeStudents.find(s => s.studentId === teacherTaskStudentFilter) || {}).studentName || 'Student')}`
    : `👥 All Enrolled Students (${activeStudents.length})`;

  const ddItems = [
    uiTag('button', {
      type: 'button',
      className: 'teacher-student-dd-item',
      'data-label': 'all enrolled students',
      onclick: "selectTeacherStudentFromDropdown('')",
      style: `width:100%;text-align:left;padding:7px 9px;border:none;border-radius:7px;font-size:12px;font-family:inherit;cursor:pointer;display:flex;justify-content:space-between;align-items:center;background:${!teacherTaskStudentFilter ? '#eef2ff' : 'transparent'};color:${!teacherTaskStudentFilter ? '#4f46e5' : 'var(--text-main)'};font-weight:${!teacherTaskStudentFilter ? '800' : '600'};`
    }, [
      uiTag('span', {}, `👥 All Enrolled Students (${activeStudents.length})`),
      !teacherTaskStudentFilter ? uiTag('span', {}, '✓') : ''
    ]),
    ...activeStudents.map(s => {
      const isSel = teacherTaskStudentFilter === s.studentId;
      return uiTag('button', {
        type: 'button',
        className: 'teacher-student-dd-item',
        'data-label': `${s.studentName} ${s.parentName}`,
        onclick: `selectTeacherStudentFromDropdown('${s.studentId}')`,
        style: `width:100%;text-align:left;padding:7px 9px;border:none;border-radius:7px;font-size:12px;font-family:inherit;cursor:pointer;display:flex;justify-content:space-between;align-items:center;background:${isSel ? '#eef2ff' : 'transparent'};color:${isSel ? '#4f46e5' : 'var(--text-main)'};font-weight:${isSel ? '800' : '600'};`
      }, [
        uiTag('span', {}, `🎓 ${escapeHtml(s.studentName)} <span style="font-size:10.5px;color:var(--text-muted);font-weight:500;">(${escapeHtml(s.parentName)})</span>`),
        isSel ? uiTag('span', {}, '✓') : ''
      ]);
    })
  ];

  const dropdown = uiTag('div', { style: 'position:relative;width:100%;' }, [
    uiTag('button', {
      type: 'button',
      onclick: 'toggleTeacherStudentDropdown()',
      style: 'width:100%;height:36px;padding:0 12px;border:1px solid var(--border-color);border-radius:9px;font-size:12.5px;font-family:inherit;background:var(--bg-surface);color:var(--text-main);display:flex;align-items:center;justify-content:space-between;cursor:pointer;font-weight:700;'
    }, [
      uiTag('span', {}, escapeHtml(selectedStudentName)),
      uiTag('span', { style: 'font-size:11px;color:var(--text-muted);' }, '▾')
    ]),
    uiTag('div', {
      id: 'teacher-student-dropdown-menu',
      style: 'display:none;position:absolute;top:40px;left:0;right:0;z-index:50;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:10px;box-shadow:0 12px 28px rgba(15,23,42,0.16);padding:6px;flex-direction:column;gap:4px;'
    }, [
      uiTag('input', {
        id: 'teacher-student-dropdown-search',
        type: 'text',
        oninput: 'filterTeacherStudentDropdown(this.value)',
        placeholder: '🔍 Search student name...',
        style: 'width:100%;height:34px;padding:0 9px;border:1px solid var(--border-color);border-radius:7px;font-size:12px;font-family:inherit;background:var(--bg-surface-alt);box-sizing:border-box;'
      }),
      uiTag('div', { style: 'max-height:170px;overflow-y:auto;display:flex;flex-direction:column;gap:2px;' }, ddItems)
    ])
  ]);

  const statusPills = [
    { id: 'all', label: `All (${selStudentTasks.length})` },
    { id: 'submitted', label: `🔔 Review (${stRev})` },
    { id: 'pending', label: `⏳ Pending (${stPend})` },
    { id: 'completed', label: `✅ Done (${stDone})` }
  ].map(f =>
    uiButton({
      label: f.label,
      variant: teacherTaskStatusFilter === f.id ? 'primary' : 'secondary',
      onclick: `if('${f.id}'==='completed'&&teacherTaskWeekScope==='active_week'){teacherTaskWeekScope='completed_week';}else if(('${f.id}'==='submitted'||'${f.id}'==='pending')&&teacherTaskWeekScope==='completed_week'){teacherTaskWeekScope='active_week';}teacherTaskStatusFilter='${f.id}';renderApp();`,
      style: 'height:32px;padding:0 11px;font-size:11.5px;font-weight:700;border-radius:99px;'
    })
  );

  const filterCard = uiTag('div', { style: 'display:flex;flex-direction:column;gap:8px;background:var(--bg-surface-alt);padding:10px 12px;border-radius:12px;border:1px solid var(--border-color);' }, [
    dropdown,
    uiTag('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;' }, statusPills)
  ]);

  const listHtml = studentFilteredTasks.length === 0
    ? uiTag('div', { style: 'font-size:13px;color:var(--text-muted);padding:16px;' }, 'No matching tasks found for this filter.')
    : studentFilteredTasks.map(t => {
        const st = store.getUserById(t.childId);
        const cmtCount = (typeof getTaskDiscussionData === 'function')
          ? getTaskDiscussionData(t).comments.length
          : (Array.isArray(t.comments) ? t.comments.length : 0);
        const info = uiTag('div', {}, [
          uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13.5px;font-weight:800;' }, [
            uiTag('span', {}, `${t.subjectIcon || '📝'} ${escapeHtml(t.title)}`),
            typeof uiTaskPriorityBadge === 'function' ? uiTaskPriorityBadge(t.priority) : '',
            getClassroomDueBadgeHtml(t),
            t.likedByChild ? uiTag('span', { style: 'font-size:10.5px;font-weight:800;color:#2563eb;background:#eff6ff;border:1px solid #bfdbfe;padding:2px 7px;border-radius:99px;' }, '👍 Liked') : '',
            uiTag('span', { style: 'font-size:11px;color:#d97706;' }, `(⭐ +${t.points || 10} pts)`)
          ]),
          t.description ? uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);margin-top:2px;' }, escapeHtml(t.description)) : '',
          uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);margin-top:2px;' },
            `Student: <strong>${escapeHtml(st ? st.name : 'Student')}</strong> • Due: ${escapeHtml(t.date || '')} • Status: <strong>${escapeHtml(t.status)}</strong>`
          )
        ]);
        const actions = uiTag('div', { style: 'display:flex;gap:6px;align-items:center;flex-wrap:wrap;' }, [
          typeof renderTaskCommentPillButton === 'function'
            ? renderTaskCommentPillButton(t.id, cmtCount)
            : uiButton({ label: `💬 ${cmtCount} Comment${cmtCount === 1 ? '' : 's'}`, variant: 'secondary', onclick: `openTaskCommentsModal('${t.id}')`, style: 'font-size:11.5px;padding:4px 10px;border-radius:99px;' }),
          t.status === 'submitted' ? uiButton({ label: '✓ Approve', variant: 'primary', onclick: `handleTeacherApproveTask('${t.id}')`, style: 'font-size:11.5px;padding:5px 10px;' }) : '',
          t.status === 'submitted' ? uiButton({ label: '↩️', variant: 'secondary', onclick: `handleTeacherRevisionTask('${t.id}')`, style: 'font-size:11.5px;padding:5px 8px;' }) : '',
          t.status !== 'completed' ? uiButton({ label: '🗑️', variant: 'secondary', onclick: `handleDeleteSingleClassroomTask('${t.id}','${escapeHtml(t.title)}')`, style: 'font-size:11.5px;padding:5px 8px;color:#dc2626;', title: 'Delete Task' }) : ''
        ]);
        return uiTag('div', { style: 'border:1px solid var(--border-color);border-radius:12px;padding:10px 12px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;' }, [info, actions]);
      }).join('');

  return filterCard + listHtml;
}

function renderTeacherTasksTab(activeStudents, clsTasks, weeklyTaskData) {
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

  const viewToggle = uiTag('div', { style: 'display:inline-flex;background:var(--bg-surface-alt);padding:3px;border-radius:10px;border:1px solid var(--border-color);gap:4px;' }, [
    uiButton({
      label: `📚 By Assignment (${groupedAssignments.length})`,
      variant: teacherTaskViewMode === 'grouped' ? 'primary' : 'secondary',
      onclick: "teacherTaskViewMode='grouped';renderApp();",
      style: 'height:32px;padding:0 12px;font-size:12px;font-weight:700;'
    }),
    uiButton({
      label: '🎓 By Student',
      variant: teacherTaskViewMode === 'student' ? 'primary' : 'secondary',
      onclick: "teacherTaskViewMode='student';renderApp();",
      style: 'height:32px;padding:0 12px;font-size:12px;font-weight:700;'
    })
  ]);

  const weekScopeSelect = uiSelect({
    className: '',
    onchange: "teacherTaskWeekScope=this.value;if(this.value==='completed_week'&&(teacherTaskStatusFilter==='submitted'||teacherTaskStatusFilter==='pending')){teacherTaskStatusFilter='all';}else if((this.value==='active_week'||this.value==='due_today'||this.value==='overdue')&&teacherTaskStatusFilter==='completed'){teacherTaskStatusFilter='all';}renderApp();",
    title: 'Filter by Week or Due Date',
    style: 'height:36px;min-height:36px;box-sizing:border-box;padding:6px 12px;line-height:1.35;border:1px solid var(--border-color);border-radius:10px;font-size:12px;font-weight:700;font-family:inherit;background:var(--bg-surface);color:var(--text-main);',
    value: teacherTaskWeekScope,
    options: [
      { value: 'active_week', label: `📅 Active Week (${weeklyTaskData.activeTasks.length})` },
      { value: 'due_today', label: `🟡 Due Today (${weeklyTaskData.dueTodayTasks.length})` },
      { value: 'overdue', label: `🔴 Overdue (${weeklyTaskData.overdueTasks.length})` },
      { value: 'completed_week', label: `✅ Done This Week (${weeklyTaskData.completedThisWeekTasks.length})` },
      { value: 'all_history', label: `🗂️ All History (${clsTasks.length})` }
    ]
  });

  const topRow = uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;' }, [viewToggle, weekScopeSelect]);
  const body = teacherTaskViewMode === 'grouped'
    ? renderTeacherGroupedAssignmentsList(groupedAssignments)
    : renderTeacherByStudentTasksView({ activeStudents, scopedTasks, weeklyTaskData, studentFilteredTasks });

  return uiTag('div', { style: 'display:flex;flex-direction:column;gap:12px;' }, [topRow, body]);
}
