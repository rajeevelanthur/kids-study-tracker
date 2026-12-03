/**
 * Kids Study Tracker - Teacher Analytics & Interactive Dashboard Widgets
 * Function-oriented UI built with ui-kit.js
 */

function highlightTeacherDonutSlice(label, count, pct, color) {
  const valEl = document.getElementById('teacher-donut-center-val');
  const lblEl = document.getElementById('teacher-donut-center-lbl');
  if (valEl) {
    valEl.textContent = `${count} (${pct}%)`;
    valEl.style.color = color;
  }
  if (lblEl) lblEl.textContent = label;
}

function resetTeacherDonutCenter(defaultPct) {
  const valEl = document.getElementById('teacher-donut-center-val');
  const lblEl = document.getElementById('teacher-donut-center-lbl');
  if (valEl) {
    valEl.textContent = `${defaultPct}%`;
    valEl.style.color = 'var(--text-main)';
  }
  if (lblEl) lblEl.textContent = 'Weekly Done';
}

function openTeacherTasksWithFilter(weekScope, statusFilter = 'all') {
  teacherTaskWeekScope = weekScope || 'active_week';
  teacherTaskStatusFilter = statusFilter || 'all';
  teacherTaskViewMode = 'student';
  teacherTaskStudentFilter = '';
  switchTeacherHubTab('tasks');
}

function openTeacherStudentTasks(studentId) {
  teacherTaskViewMode = 'student';
  teacherTaskWeekScope = 'active_week';
  teacherTaskStatusFilter = 'all';
  teacherTaskStudentFilter = studentId || '';
  switchTeacherHubTab('tasks');
}

function toggleTeacherActivityDay(dateStr) {
  teacherActivitySelectedDay = (teacherActivitySelectedDay === dateStr) ? '' : dateStr;
  renderApp();
}

function renderTeacherDonutWidget(weeklyTaskData) {
  const weekAll = weeklyTaskData.dashboardAllTasks;
  const doneCount = weeklyTaskData.completedThisWeekTasks.length;
  const revCount = weeklyTaskData.submittedTasks.length;
  const dueTodayCount = weeklyTaskData.activeTasks.filter(t => t.date === TODAY_STR && t.status !== 'submitted').length;
  const overdueCount = weeklyTaskData.activeTasks.filter(t => t.date && t.date < TODAY_STR && t.status !== 'submitted').length;
  const upcomingCount = weeklyTaskData.activeTasks.filter(t => (!t.date || t.date > TODAY_STR) && t.status !== 'submitted').length;
  const totalWeek = weekAll.length;
  const overallPct = totalWeek > 0 ? Math.round((doneCount / totalWeek) * 100) : 0;

  const slices = [
    { id: 'completed', label: 'Completed', count: doneCount, color: '#10b981', weekScope: 'completed_week', statusFilter: 'completed' },
    { id: 'review', label: 'Awaiting Review', count: revCount, color: '#8b5cf6', weekScope: 'active_week', statusFilter: 'submitted' },
    { id: 'due_today', label: 'Due Today', count: dueTodayCount, color: '#f59e0b', weekScope: 'due_today', statusFilter: 'all' },
    { id: 'overdue', label: 'Overdue', count: overdueCount, color: '#ef4444', weekScope: 'overdue', statusFilter: 'all' },
    { id: 'upcoming', label: 'Upcoming', count: upcomingCount, color: '#3b82f6', weekScope: 'active_week', statusFilter: 'pending' }
  ];

  const radius = 50;
  const circ = 2 * Math.PI * radius;
  let accLen = 0;
  const svgSlices = totalWeek > 0
    ? slices.filter(s => s.count > 0).map(s => {
        const len = (s.count / totalWeek) * circ;
        const offset = -accLen;
        accLen += len;
        const pct = Math.round((s.count / totalWeek) * 100);
        return `<circle cx="68" cy="68" r="${radius}" fill="transparent" stroke="${s.color}" stroke-width="18"
          stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"
          style="cursor:pointer;transition:stroke-width 0.15s ease;"
          onmouseenter="this.setAttribute('stroke-width','21'); highlightTeacherDonutSlice('${escapeHtml(s.label)}', ${s.count}, ${pct}, '${s.color}');"
          onmouseleave="this.setAttribute('stroke-width','18'); resetTeacherDonutCenter(${overallPct});"
          onclick="openTeacherTasksWithFilter('${s.weekScope}', '${s.statusFilter}')" />`;
      }).join('')
    : `<circle cx="68" cy="68" r="${radius}" fill="transparent" stroke="#e2e8f0" stroke-width="18" />`;

  const legendButtons = slices.map(s => {
    const pct = totalWeek > 0 ? Math.round((s.count / totalWeek) * 100) : 0;
    return uiTag('button', {
      type: 'button',
      onclick: `openTeacherTasksWithFilter('${s.weekScope}', '${s.statusFilter}')`,
      onmouseenter: `highlightTeacherDonutSlice('${s.label}', ${s.count}, ${pct}, '${s.color}')`,
      onmouseleave: `resetTeacherDonutCenter(${overallPct})`,
      style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:34px;padding:6px 10px;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-surface);cursor:pointer;font-family:inherit;font-size:11.5px;'
    }, [
      uiTag('span', { style: 'display:inline-flex;align-items:center;gap:6px;font-weight:700;color:var(--text-main);' }, [
        uiTag('span', { style: `width:9px;height:9px;border-radius:50%;background:${s.color};display:inline-block;` }),
        s.label
      ]),
      uiTag('strong', { style: `color:${s.color};` }, String(s.count))
    ]);
  });

  return uiTag('div', { style: 'border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;' }, [
    uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;' }, [
      uiTag('div', {}, [
        uiTag('div', { style: 'font-size:13.5px;font-weight:800;color:var(--text-main);' }, '🍩 Weekly Task Status'),
        uiTag('div', { style: 'font-size:11px;color:var(--text-muted);' }, 'Hover to inspect • Click slice to filter')
      ]),
      uiTag('span', { style: 'font-size:11px;font-weight:800;background:#eef2ff;color:#4f46e5;padding:3px 8px;border-radius:99px;' }, `${totalWeek} Total`)
    ]),
    uiTag('div', { style: 'display:flex;align-items:center;gap:14px;flex-wrap:wrap;justify-content:center;' }, [
      `<div style="position:relative;width:136px;height:136px;flex-shrink:0;">
        <svg viewBox="0 0 136 136" style="width:136px;height:136px;transform:rotate(-90deg);">${svgSlices}</svg>
        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;text-align:center;padding:8px;">
          <div id="teacher-donut-center-val" style="font-size:18px;font-weight:900;color:var(--text-main);line-height:1.1;">${overallPct}%</div>
          <div id="teacher-donut-center-lbl" style="font-size:10px;font-weight:700;color:var(--text-muted);margin-top:2px;">Weekly Done</div>
        </div>
      </div>`,
      uiTag('div', { style: 'flex:1;min-width:135px;display:flex;flex-direction:column;gap:5px;' }, legendButtons)
    ])
  ]);
}

function renderTeacherActivityTrendWidget(clsTasks, weeklyTaskData) {
  const daySlots = [];
  const baseDate = new Date((teacherActivityChartMode === 'this_week' ? weeklyTaskData.currentWeek.mondayStr : TODAY_STR) + 'T00:00:00');
  if (teacherActivityChartMode === 'last_7_days') baseDate.setDate(baseDate.getDate() - 6);
  const shortDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = 0; i < 7; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const dayTasks = clsTasks.filter(t => t.date === dateStr || (t.approvedAt && t.approvedAt.slice(0, 10) === dateStr));
    const completed = dayTasks.filter(t => t.status === 'completed').length;
    const submitted = dayTasks.filter(t => t.status === 'submitted').length;
    const pending = dayTasks.filter(t => t.status !== 'completed' && t.status !== 'submitted').length;
    daySlots.push({
      dateStr,
      dayLabel: shortDays[d.getDay()],
      completed,
      submitted,
      pending,
      total: completed + submitted + pending,
      isToday: dateStr === TODAY_STR
    });
  }

  const maxDayTotal = Math.max(1, ...daySlots.map(d => d.total));
  const selectedDayObj = teacherActivitySelectedDay ? daySlots.find(d => d.dateStr === teacherActivitySelectedDay) : null;

  const modeButtons = [
    ['this_week', 'This Week'],
    ['last_7_days', 'Last 7d']
  ].map(([mode, lbl]) =>
    uiTag('button', {
      type: 'button',
      onclick: `teacherActivityChartMode='${mode}';teacherActivitySelectedDay='';renderApp();`,
      style: `border:none;border-radius:6px;min-height:30px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;font-family:inherit;background:${teacherActivityChartMode === mode ? '#4f46e5' : 'transparent'};color:${teacherActivityChartMode === mode ? '#fff' : 'var(--text-muted)'};`
    }, lbl)
  );

  const bars = daySlots.map(d => {
    const doneH = d.total > 0 ? Math.round((d.completed / maxDayTotal) * 76) : 0;
    const revH = d.total > 0 ? Math.round((d.submitted / maxDayTotal) * 76) : 0;
    const pendH = d.total > 0 ? Math.round((d.pending / maxDayTotal) * 76) : 0;
    const isSel = teacherActivitySelectedDay === d.dateStr;
    return uiTag('button', {
      type: 'button',
      onclick: `toggleTeacherActivityDay('${d.dateStr}')`,
      title: `${d.dayLabel} (${d.dateStr}): ${d.completed} done, ${d.submitted} review, ${d.pending} pending`,
      style: `border:${isSel ? '1.5px solid #4f46e5' : '1px solid transparent'};background:${isSel ? '#eef2ff' : 'transparent'};border-radius:8px;padding:4px 2px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-family:inherit;`
    }, [
      uiTag('div', { style: 'font-size:10px;font-weight:800;color:var(--text-muted);margin-bottom:3px;' }, d.total > 0 ? String(d.total) : ''),
      uiTag('div', { style: 'width:18px;display:flex;flex-direction:column-reverse;border-radius:5px;overflow:hidden;background:#f1f5f9;min-height:4px;' }, [
        doneH > 0 ? uiTag('div', { style: `height:${doneH}px;background:#10b981;` }) : '',
        revH > 0 ? uiTag('div', { style: `height:${revH}px;background:#8b5cf6;` }) : '',
        pendH > 0 ? uiTag('div', { style: `height:${pendH}px;background:#f59e0b;` }) : ''
      ]),
      uiTag('div', { style: `font-size:10px;font-weight:${d.isToday ? '900' : '700'};color:${d.isToday ? '#4f46e5' : 'var(--text-muted)'};margin-top:4px;` }, d.dayLabel)
    ]);
  });

  const footerText = selectedDayObj
    ? uiTag('span', { style: 'font-weight:700;color:var(--text-main);' }, `📅 ${selectedDayObj.dayLabel} (${selectedDayObj.dateStr}): ✅ ${selectedDayObj.completed} • 🔔 ${selectedDayObj.submitted} • ⏳ ${selectedDayObj.pending}`)
    : uiTag('span', { style: 'color:var(--text-muted);font-weight:600;' }, '🟢 Done &nbsp; 🟣 Review &nbsp; 🟡 Pending');

  return uiTag('div', { style: 'border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;' }, [
    uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;' }, [
      uiTag('div', {}, [
        uiTag('div', { style: 'font-size:13.5px;font-weight:800;color:var(--text-main);' }, '📈 7-Day Activity Trend'),
        uiTag('div', { style: 'font-size:11px;color:var(--text-muted);' }, 'Click a day bar for breakdown')
      ]),
      uiTag('div', { style: 'display:inline-flex;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:8px;padding:2px;gap:2px;' }, modeButtons)
    ]),
    uiTag('div', { style: 'display:grid;grid-template-columns:repeat(7,1fr);gap:6px;align-items:end;height:122px;padding:8px 6px 4px;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:10px;' }, bars),
    uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;font-size:11px;' }, footerText)
  ]);
}

function renderTeacherStudentRingsWidget(activeStudents, weeklyTaskData) {
  const weekAll = weeklyTaskData.dashboardAllTasks;
  const ringCirc = 2 * Math.PI * 15;
  const studentRings = activeStudents.map(s => {
    const stWeek = weekAll.filter(t => t.childId === s.studentId);
    const stDone = stWeek.filter(t => t.status === 'completed').length;
    const stOverdue = stWeek.filter(t => t.status !== 'completed' && t.date && t.date < TODAY_STR).length;
    const stDueToday = stWeek.filter(t => t.status !== 'completed' && t.date === TODAY_STR).length;
    const stPct = stWeek.length > 0 ? Math.round((stDone / stWeek.length) * 100) : 0;
    const stColor = stOverdue > 0 ? '#ef4444' : (stDueToday > 0 ? '#f59e0b' : '#10b981');
    const stBadge = stOverdue > 0
      ? `🔴 ${stOverdue} Overdue`
      : (stDueToday > 0 ? `🟡 ${stDueToday} Due Today` : (stWeek.length > 0 && stDone === stWeek.length ? '✅ All Done' : '🟢 On Track'));
    return { ...s, stDone, stTotal: stWeek.length, stPct, stColor, stBadge };
  }).sort((a, b) => a.stPct - b.stPct);

  const listHtml = studentRings.length === 0
    ? uiTag('div', { style: 'font-size:12px;color:var(--text-muted);padding:12px 0;' }, 'No active students enrolled yet.')
    : studentRings.map(sr => {
        const offset = ringCirc - (sr.stPct / 100) * ringCirc;
        return uiTag('div', {
          onclick: `openTeacherStudentTasks('${sr.studentId}')`,
          style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 9px;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:10px;cursor:pointer;'
        }, [
          uiTag('div', { style: 'display:flex;align-items:center;gap:9px;min-width:0;flex:1;' }, [
            `<div style="position:relative;width:36px;height:36px;flex-shrink:0;">
              <svg viewBox="0 0 36 36" style="width:36px;height:36px;transform:rotate(-90deg);">
                <circle cx="18" cy="18" r="15" fill="transparent" stroke="#e2e8f0" stroke-width="4" />
                <circle cx="18" cy="18" r="15" fill="transparent" stroke="${sr.stColor}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${ringCirc.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" />
              </svg>
              <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:900;color:var(--text-main);">${sr.stPct}%</div>
            </div>`,
            uiTag('div', { style: 'min-width:0;' }, [
              uiTag('div', { style: 'font-size:12.5px;font-weight:800;color:var(--text-main);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' }, escapeHtml(sr.studentName)),
              uiTag('div', { style: 'font-size:10.5px;color:var(--text-muted);font-weight:600;' }, `${sr.stDone}/${sr.stTotal} done • ${sr.stBadge}`)
            ])
          ]),
          uiButton({
            label: '➕',
            variant: 'secondary',
            onclick: `event.stopPropagation(); openAssignClassroomTaskModal('${sr.studentId}');`,
            style: 'min-width:34px;height:34px;padding:0;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;',
            title: `Assign Task to ${sr.studentName}`
          })
        ]);
      });

  return uiTag('div', { style: 'border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px;' }, [
    uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;' }, [
      uiTag('div', {}, [
        uiTag('div', { style: 'font-size:13.5px;font-weight:800;color:var(--text-main);' }, '🎯 Student Progress Rings'),
        uiTag('div', { style: 'font-size:11px;color:var(--text-muted);' }, 'Click student to view tasks • ➕ to assign')
      ]),
      uiTag('span', { style: 'font-size:11px;font-weight:800;background:#ecfdf5;color:#059669;padding:3px 8px;border-radius:99px;' }, `${activeStudents.length} Students`)
    ]),
    uiTag('div', { style: 'display:flex;flex-direction:column;gap:6px;max-height:178px;overflow-y:auto;padding-right:2px;' }, listHtml)
  ]);
}

function renderTeacherInteractiveWidgets(activeCls, activeStudents, clsTasks, weeklyTaskData) {
  if (!activeCls) return '';
  return uiTag('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;margin-bottom:14px;' }, [
    renderTeacherDonutWidget(weeklyTaskData),
    renderTeacherActivityTrendWidget(clsTasks, weeklyTaskData),
    renderTeacherStudentRingsWidget(activeStudents, weeklyTaskData)
  ]);
}
