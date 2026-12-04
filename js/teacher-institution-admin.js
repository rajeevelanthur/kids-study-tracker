/**
 * Kids Study Tracker - Institution Admin Hub (Inside Teacher Dashboard)
 * Modular Sub-Tab Shell:
 * - overview : KPIs, Class-wise Performance Comparison (Ranked) & Broadcast Notice
 * - teachers : Institution Teachers Directory, Activity & Review Monitor, Add/Reset PIN
 * - students : School-Wide Student Search Grid, Join Approvals & Class Transfer (teacher-institution-students.js)
 * - reports  : 3 Printable Reports (teacher-institution-reports.js)
 */

var instAdminSubTab = 'overview'; // 'overview' | 'teachers' | 'students' | 'reports'
var instAdminTeacherSearch = '';
var instAdminTeacherPage = 1;
var instAdminTeacherPageSize = 10;

function switchInstAdminSubTab(subTab) {
  instAdminSubTab = subTab || 'overview';
  renderApp();
}

function setInstAdminTeacherSearch(q) {
  instAdminTeacherSearch = q || '';
  instAdminTeacherPage = 1;
  refreshInstTeachersListDom();
}

function setInstAdminTeacherPage(page) {
  instAdminTeacherPage = Math.max(1, Number(page) || 1);
  refreshInstTeachersListDom();
}

function refreshInstTeachersListDom() {
  const wrap = document.getElementById('inst-teachers-list-wrap');
  const titleEl = document.getElementById('inst-teachers-heading');
  const currentUser = store.getCurrentUser();
  if (!wrap || !currentUser) {
    renderApp();
    return;
  }
  const ctx = getInstitutionHubContext(currentUser);
  const { listHtml, total } = buildInstTeachersListContent(ctx);
  wrap.innerHTML = listHtml;
  if (titleEl) titleEl.textContent = `👩‍🏫 Teachers & Activity Monitor (${total})`;
}

function getInstitutionPeriodStart(period) {
  const now = new Date();
  if (period === 'this_week') {
    const d = new Date(now);
    const day = d.getDay();
    const diff = (day === 0 ? -6 : 1 - day);
    d.setDate(d.getDate() + diff);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }
  if (period === 'this_month') {
    return new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  }
  return 0;
}

/**
 * Single-pass O(N) analytics builder across classrooms, teachers, and students.
 */
function getInstitutionHubContext(currentUser, { period = 'this_week' } = {}) {
  const instId = (currentUser && (currentUser.adminInstitutionId || currentUser.institutionId)) || '';
  const inst = (instId && typeof store.getInstitutionById === 'function' ? store.getInstitutionById(instId) : null) || {
    id: instId,
    name: (currentUser && currentUser.institution) || 'My Institution',
    code: (currentUser && currentUser.institutionCode) || ''
  };
  const teachers = (instId && typeof store.getInstitutionTeachers === 'function')
    ? store.getInstitutionTeachers(instId)
    : [];
  const teacherIds = new Set(teachers.map(t => t.id));
  const allClassrooms = typeof store.getClassrooms === 'function' ? store.getClassrooms() : [];
  const instClassrooms = allClassrooms.filter(c =>
    c.status !== 'deleted' && (c.institutionId === instId || teacherIds.has(c.teacherId))
  );
  const activeClassrooms = instClassrooms.filter(c => c.status !== 'archived');
  const activeClsMap = new Map();
  const classStatsMap = new Map();
  activeClassrooms.forEach(cls => {
    activeClsMap.set(cls.id, cls);
    classStatsMap.set(cls.id, {
      cls,
      studentCount: 0,
      assigned: 0,
      completed: 0,
      submitted: 0,
      pending: 0,
      overdue: 0,
      completionPct: 0
    });
  });

  const teacherStatsMap = new Map();
  teachers.forEach(t => {
    teacherStatsMap.set(t.id, {
      teacher: t,
      classCount: 0,
      studentCount: 0,
      assigned: 0,
      reviewed: 0,
      pendingReview: 0,
      completionPct: 0
    });
  });

  activeClassrooms.forEach(cls => {
    const tStat = teacherStatsMap.get(cls.teacherId);
    if (tStat) tStat.classCount++;
  });

  const allEnrollments = typeof store.getAllEnrollments === 'function' ? store.getAllEnrollments() : [];
  const activeEnrollments = [];
  const pendingEnrollments = [];
  const studentStatsByComposite = new Map();

  for (let i = 0; i < allEnrollments.length; i++) {
    const e = allEnrollments[i];
    const cls = activeClsMap.get(e.classroomId);
    if (!cls) continue;
    if (e.status === 'pending') {
      pendingEnrollments.push({ enrollment: e, cls });
      continue;
    }
    if (e.status !== 'active') continue;

    activeEnrollments.push(e);
    const cStat = classStatsMap.get(cls.id);
    if (cStat) cStat.studentCount++;
    const tStat = teacherStatsMap.get(cls.teacherId);
    if (tStat) tStat.studentCount++;

    studentStatsByComposite.set(`${cls.id}:${e.studentId}`, {
      enrollment: e,
      cls,
      assigned: 0,
      completed: 0,
      pending: 0,
      points: 0,
      completionPct: 0
    });
  }

  const startMs = getInstitutionPeriodStart(period);
  const allTasks = store.getTasks();
  const instTasks = [];
  let totalCompleted = 0;
  let totalPendingReview = 0;

  for (let i = 0; i < allTasks.length; i++) {
    const t = allTasks[i];
    const cls = activeClsMap.get(t.classroomId);
    if (!cls) continue;
    if (startMs > 0) {
      const tMs = new Date(t.createdAt || t.dueDate || 0).getTime();
      if (tMs && tMs < startMs) continue;
    }
    instTasks.push(t);

    const cStat = classStatsMap.get(cls.id);
    const tStat = teacherStatsMap.get(cls.teacherId);
    const sStat = studentStatsByComposite.get(`${cls.id}:${t.childId}`);

    if (cStat) cStat.assigned++;
    if (tStat) tStat.assigned++;
    if (sStat) sStat.assigned++;

    if (t.status === 'completed') {
      totalCompleted++;
      if (cStat) cStat.completed++;
      if (tStat) tStat.reviewed++;
      if (sStat) {
        sStat.completed++;
        sStat.points += Number(t.points || 0);
      }
    } else if (t.status === 'submitted') {
      totalPendingReview++;
      if (cStat) cStat.submitted++;
      if (tStat) tStat.pendingReview++;
      if (sStat) sStat.pending++;
    } else if (t.status === 'overdue') {
      if (cStat) cStat.overdue++;
      if (sStat) sStat.pending++;
    } else {
      if (cStat) cStat.pending++;
      if (sStat) sStat.pending++;
    }
  }

  const rankedClasses = Array.from(classStatsMap.values()).map(cs => {
    cs.completionPct = cs.assigned > 0 ? Math.round((cs.completed / cs.assigned) * 100) : 0;
    return cs;
  }).sort((a, b) => b.completionPct - a.completionPct || b.completed - a.completed);

  const teacherStatsList = Array.from(teacherStatsMap.values()).map(ts => {
    ts.completionPct = ts.assigned > 0 ? Math.round((ts.reviewed / ts.assigned) * 100) : 0;
    return ts;
  });

  const studentStatsList = Array.from(studentStatsByComposite.values()).map(ss => {
    ss.completionPct = ss.assigned > 0 ? Math.round((ss.completed / ss.assigned) * 100) : 0;
    return ss;
  });

  const weeklyPct = instTasks.length > 0 ? Math.round((totalCompleted / instTasks.length) * 100) : 0;

  return {
    instId,
    inst,
    period,
    teachers,
    instClassrooms,
    activeClassrooms,
    activeEnrollments,
    pendingEnrollments,
    instTasks,
    weeklyPct,
    pendingReviewTotal: totalPendingReview,
    rankedClasses,
    teacherStatsMap,
    teacherStatsList,
    studentStatsList
  };
}

function renderInstAdminKpiCard(icon, value, label, toneColor = 'var(--primary)') {
  return uiTag('div', {
    style: 'border:1px solid var(--border-color);background:var(--bg-surface);border-radius:12px;padding:12px 14px;display:flex;align-items:center;gap:10px;'
  }, [
    uiTag('div', { style: 'font-size:22px;flex-shrink:0;' }, icon),
    uiTag('div', {}, [
      uiTag('div', { style: `font-size:19px;font-weight:900;color:${toneColor};line-height:1.1;` }, String(value)),
      uiTag('div', { style: 'font-size:11.5px;font-weight:700;color:var(--text-muted);margin-top:2px;' }, escapeHtml(label))
    ])
  ]);
}

function renderInstAdminClassComparisonCard(ctx) {
  const { rankedClasses } = ctx;
  const body = rankedClasses.length === 0
    ? uiEmptyState('No active classrooms in this institution yet.', 'border:1px dashed var(--border-color);border-radius:10px;')
    : uiTag('div', { style: 'display:flex;flex-direction:column;gap:10px;' },
        rankedClasses.map((cs, idx) => {
          const barColor = cs.completionPct >= 75 ? '#10b981' : (cs.completionPct >= 40 ? '#f59e0b' : '#ef4444');
          const isTop = idx === 0 && cs.assigned > 0 && cs.completionPct > 0;
          return uiTag('div', {
            style: 'border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:12px;padding:11px 13px;'
          }, [
            uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;' }, [
              uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
                uiTag('span', { style: 'font-size:13.5px;font-weight:800;color:var(--text-main);' }, `🏫 ${escapeHtml(cs.cls.name)}`),
                uiBadge(cs.cls.code || '', 'solid-emerald'),
                isTop ? uiBadge('🏆 Top Class', 'solid-amber') : '',
                uiTag('span', { style: 'font-size:11.5px;color:var(--text-muted);font-weight:600;' },
                  `👩‍🏫 ${escapeHtml(cs.cls.teacherName || 'Teacher')} • 🎓 ${cs.studentCount} student${cs.studentCount === 1 ? '' : 's'}`
                )
              ]),
              uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
                cs.submitted > 0 ? uiBadge(`📝 ${cs.submitted} Review Due`, 'solid-amber') : '',
                uiTag('span', { style: `font-size:13px;font-weight:900;color:${barColor};` }, `${cs.completionPct}%`)
              ])
            ]),
            uiTag('div', { style: 'height:8px;border-radius:99px;background:var(--border-color);overflow:hidden;margin-bottom:6px;' },
              uiTag('div', { style: `height:100%;width:${cs.completionPct}%;background:${barColor};border-radius:99px;transition:width 0.3s ease;` })
            ),
            uiTag('div', { style: 'display:flex;flex-wrap:wrap;gap:12px;font-size:11.5px;color:var(--text-muted);font-weight:600;' }, [
              uiTag('span', {}, `📋 Assigned: <strong>${cs.assigned}</strong>`),
              uiTag('span', { style: 'color:#059669;' }, `✅ Completed: <strong>${cs.completed}</strong>`),
              uiTag('span', { style: 'color:#d97706;' }, `⏳ Pending/Due: <strong>${cs.pending + cs.overdue}</strong>`)
            ])
          ]);
        })
      );

  return uiTag('div', { className: 'card', style: 'padding:16px;margin-bottom:14px;' }, [
    uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;' }, [
      uiTag('div', { style: 'font-size:14px;font-weight:800;color:var(--text-main);' }, `📊 Class-Wise Performance Comparison (${rankedClasses.length})`),
      uiTag('span', { style: 'font-size:11.5px;color:var(--text-muted);font-weight:600;' }, 'Ranked by Weekly Completion %')
    ]),
    body
  ]);
}

function renderInstAdminOverviewSection(ctx) {
  const { teachers, activeClassrooms, activeEnrollments, weeklyPct } = ctx;

  const kpiGrid = uiTag('div', {
    style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:14px;'
  }, [
    renderInstAdminKpiCard('👩‍🏫', teachers.length, 'Teachers', '#4f46e5'),
    renderInstAdminKpiCard('🏫', activeClassrooms.length, 'Active Classrooms', '#059669'),
    renderInstAdminKpiCard('🎓', activeEnrollments.length, 'Active Students', '#0284c7'),
    renderInstAdminKpiCard('📈', `${weeklyPct}%`, 'Weekly Completion', '#d97706')
  ]);

  return kpiGrid + renderInstAdminClassComparisonCard(ctx) + renderInstAdminBroadcastSection(ctx);
}

function buildInstTeachersListContent(ctx) {
  const { teachers, teacherStatsMap } = ctx;
  const workspaces = store.getFamilies();
  const q = instAdminTeacherSearch.trim().toLowerCase();

  const filtered = teachers.filter(t => {
    if (!q) return true;
    const ws = workspaces.find(f => f.id === t.familyId);
    const hay = `${t.name || ''} ${t.email || ''} ${(ws && ws.code) || ''}`.toLowerCase();
    return hay.includes(q);
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / instAdminTeacherPageSize));
  const safePage = Math.min(Math.max(1, instAdminTeacherPage), totalPages);
  instAdminTeacherPage = safePage;
  const start = (safePage - 1) * instAdminTeacherPageSize;
  const pageItems = filtered.slice(start, start + instAdminTeacherPageSize);

  const listHtml = filtered.length === 0
    ? uiEmptyState('No teachers found in this institution.', 'border:1px dashed var(--border-color);border-radius:10px;')
    : uiTag('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:10px;' },
        pageItems.map(t => {
          const ws = workspaces.find(f => f.id === t.familyId);
          const tStat = teacherStatsMap.get(t.id) || { classCount: 0, studentCount: 0, assigned: 0, reviewed: 0, pendingReview: 0, completionPct: 0 };

          return uiTag('div', {
            style: 'border:1px solid var(--border-color);background:var(--bg-surface-alt);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;'
          }, [
            uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:flex-start;gap:8px;' }, [
              uiTag('div', { style: 'min-width:0;flex:1;' }, [
                uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
                  uiTag('span', { style: 'font-size:13.5px;font-weight:800;color:var(--text-main);' }, `${t.avatar || '🧑‍🏫'} ${escapeHtml(t.name)}`),
                  ws && ws.code ? uiBadge(ws.code, 'solid-indigo') : '',
                  t.isInstitutionAdmin ? uiBadge('👑 Admin', 'solid-emerald') : ''
                ]),
                uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);margin-top:2px;' },
                  `${escapeHtml(t.email || (ws && ws.parentEmail) || 'No email')}`
                )
              ]),
              uiButton({
                label: '🔑 Reset PIN',
                variant: 'secondary',
                onclick: `openInstAdminResetPinModal('${escapeHtml(t.id)}')`,
                style: 'padding:5px 10px;font-size:11.5px;font-weight:700;white-space:nowrap;'
              })
            ]),
            uiTag('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;padding-top:6px;border-top:1px solid var(--border-color);font-size:11px;font-weight:700;' }, [
              uiBadge(`🏫 ${tStat.classCount} Class`, 'neutral'),
              uiBadge(`🎓 ${tStat.studentCount} Students`, 'neutral'),
              uiBadge(`📝 ${tStat.assigned} Assigned`, 'indigo'),
              uiBadge(`✅ ${tStat.reviewed} Reviewed (${tStat.completionPct}%)`, 'emerald'),
              tStat.pendingReview > 0 ? uiBadge(`⏳ ${tStat.pendingReview} Review Due`, 'solid-amber') : ''
            ])
          ]);
        })
      );

  const pager = total > instAdminTeacherPageSize
    ? uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding-top:10px;border-top:1px solid var(--border-color);font-size:12px;' }, [
        uiTag('span', { style: 'color:var(--text-muted);' }, `Showing ${start + 1}–${Math.min(total, start + instAdminTeacherPageSize)} of ${total}`),
        uiTag('div', { style: 'display:flex;gap:6px;align-items:center;' }, [
          uiButton({ label: '‹ Prev', variant: 'secondary', disabled: safePage <= 1, onclick: `setInstAdminTeacherPage(${safePage - 1})`, style: 'padding:4px 10px;font-size:11.5px;' }),
          uiTag('span', { style: 'font-weight:700;' }, `${safePage} / ${totalPages}`),
          uiButton({ label: 'Next ›', variant: 'secondary', disabled: safePage >= totalPages, onclick: `setInstAdminTeacherPage(${safePage + 1})`, style: 'padding:4px 10px;font-size:11.5px;' })
        ])
      ])
    : '';

  return { listHtml: listHtml + pager, total };
}

function renderInstAdminTeachersSection(ctx) {
  const { listHtml, total } = buildInstTeachersListContent(ctx);

  return uiTag('div', { className: 'card', style: 'padding:16px;' }, [
    uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;' }, [
      uiTag('div', { id: 'inst-teachers-heading', style: 'font-size:14px;font-weight:800;color:var(--text-main);' }, `👩‍🏫 Teachers & Activity Monitor (${total})`),
      uiTag('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;' }, [
        uiInput({
          type: 'text',
          value: instAdminTeacherSearch,
          oninput: 'setInstAdminTeacherSearch(this.value)',
          placeholder: '🔍 Search teacher, TCH code...',
          style: 'width:200px;height:36px;padding:0 10px;font-size:12.5px;'
        }),
        uiButton({
          label: '➕ Add Teacher',
          variant: 'primary',
          onclick: 'openInstAdminAddTeacherModal()',
          style: 'height:36px;padding:0 14px;font-size:12.5px;font-weight:700;'
        })
      ])
    ]),
    uiTag('div', { id: 'inst-teachers-list-wrap' }, listHtml)
  ]);
}

function renderInstAdminBroadcastSection(ctx) {
  const { activeClassrooms } = ctx;
  if (activeClassrooms.length === 0) {
    return uiTag('div', { className: 'card', style: 'padding:16px;' }, [
      uiTag('div', { style: 'font-size:14px;font-weight:800;color:var(--text-main);margin-bottom:8px;' }, '📣 Broadcast School Notice'),
      uiEmptyState('Create at least one active classroom in this institution to broadcast notices.', 'border:1px dashed var(--border-color);border-radius:10px;')
    ]);
  }

  return uiTag('div', { className: 'card', style: 'padding:16px;border:1px solid #c7d2fe;background:#eef2ff;' }, [
    uiTag('div', { style: 'font-size:14.5px;font-weight:800;color:#312e81;margin-bottom:4px;' }, '📣 Broadcast School-Wide Notice'),
    uiTag('p', { style: 'font-size:12px;color:#4338ca;margin:0 0 10px;' },
      `Send an announcement to all ${activeClassrooms.length} active classrooms at once or pick specific classes.`
    ),
    uiTag('form', { onsubmit: 'handleInstAdminBroadcastNotice(event)', style: 'display:flex;flex-direction:column;gap:8px;' }, [
      uiTag('textarea', {
        name: 'broadcastMessage',
        required: true,
        rows: 3,
        placeholder: 'Write school announcement (e.g. Tomorrow is a holiday, Exam timetable)...',
        style: 'width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #c7d2fe;border-radius:10px;font-size:13px;font-family:inherit;background:#fff;color:var(--text-main);'
      }),
      uiTag('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;' }, [
        uiTag('input', {
          name: 'broadcastLink',
          type: 'url',
          placeholder: 'Optional Google Drive / YouTube URL (https://...)',
          style: 'flex:1;min-width:200px;height:38px;box-sizing:border-box;padding:0 12px;border:1px solid #c7d2fe;border-radius:10px;font-size:12.5px;background:#fff;color:var(--text-main);'
        }),
        uiTag('select', {
          name: 'broadcastExpiryDays',
          title: 'Auto-Expire Duration',
          style: 'width:auto;min-width:155px;min-height:38px;box-sizing:border-box;padding:7px 12px;border:1px solid #c7d2fe;border-radius:10px;font-size:12.5px;font-weight:700;background:#fff;color:#3730a3;line-height:1.35;'
        }, [
          uiTag('option', { value: '1', selected: true }, '⏳ 1 Day (Default)'),
          uiTag('option', { value: '3' }, '⏳ 3 Days'),
          uiTag('option', { value: '7' }, '⏳ 7 Days'),
          uiTag('option', { value: '30' }, '⏳ 30 Days'),
          uiTag('option', { value: '0' }, '♾️ Never Expire')
        ])
      ]),
      uiTag('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 10px;background:#fff;border:1px solid #c7d2fe;border-radius:10px;' }, [
        uiTag('span', { style: 'font-size:12px;font-weight:800;color:#3730a3;' }, 'Target Classes:'),
        ...activeClassrooms.map(cls =>
          uiTag('label', { style: 'display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;cursor:pointer;' }, [
            uiTag('input', { type: 'checkbox', name: 'targetClassIds', value: cls.id, checked: true }),
            escapeHtml(cls.name)
          ])
        )
      ]),
      uiTag('div', { style: 'display:flex;justify-content:flex-end;' }, [
        uiButton({
          label: '📣 Broadcast Notice',
          type: 'submit',
          variant: 'primary',
          style: 'height:38px;padding:0 18px;font-size:13px;font-weight:700;'
        })
      ])
    ])
  ]);
}

function renderTeacherInstitutionHub(currentUser) {
  if (!currentUser || !currentUser.isInstitutionAdmin) {
    return uiEmptyState('Institution Admin access is required for this section.');
  }
  const period = (instAdminSubTab === 'reports' && typeof instReportPeriod !== 'undefined') ? instReportPeriod : 'this_week';
  const ctx = getInstitutionHubContext(currentUser, { period });
  const { inst, pendingReviewTotal, teachers, activeEnrollments, pendingEnrollments } = ctx;

  const banner = uiTag('div', {
    style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:14px 16px;border-radius:14px;background:linear-gradient(135deg,#eef2ff,#f5f3ff);border:1px solid #c7d2fe;margin-bottom:12px;'
  }, [
    uiTag('div', {}, [
      uiTag('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;' }, [
        uiTag('span', { style: 'font-size:17px;font-weight:900;color:#312e81;' }, `🏛️ ${escapeHtml(inst.name)}`),
        inst.code ? uiBadge(inst.code, 'solid-indigo') : '',
        uiBadge('👑 Institution Admin', 'solid-emerald')
      ]),
      uiTag('div', { style: 'font-size:12px;color:#4338ca;margin-top:3px;' },
        'School-wide class performance, teacher activity, student transfers, and printable reports.'
      )
    ]),
    pendingReviewTotal > 0 ? uiBadge(`📝 ${pendingReviewTotal} Pending Reviews`, 'solid-amber') : ''
  ]);

  const subTabBar = uiTag('div', { className: 'sa-subtab-bar', style: 'margin-bottom:14px;' }, [
    ['overview', '📊 Overview & Classes'],
    ['teachers', `👩‍🏫 Teachers & Activity (${teachers.length})`],
    ['students', `🎓 Students (${activeEnrollments.length}${pendingEnrollments.length > 0 ? ` • ${pendingEnrollments.length} Pending` : ''})`],
    ['reports', '🖨️ Printable Reports']
  ].map(([key, label]) =>
    uiTag('button', {
      type: 'button',
      class: `btn sa-subtab-btn ${instAdminSubTab === key ? 'btn-primary' : 'btn-outline-secondary'}`,
      onclick: `switchInstAdminSubTab('${key}')`
    }, label)
  ));

  let body = '';
  if (instAdminSubTab === 'teachers') {
    body = renderInstAdminTeachersSection(ctx);
  } else if (instAdminSubTab === 'students' && typeof renderInstAdminStudentsSection === 'function') {
    body = renderInstAdminStudentsSection(ctx);
  } else if (instAdminSubTab === 'reports' && typeof renderInstAdminReportsSection === 'function') {
    body = renderInstAdminReportsSection(ctx);
  } else {
    body = renderInstAdminOverviewSection(ctx);
  }

  return banner + subTabBar + body;
}

function handleInstAdminBroadcastNotice(e) {
  e.preventDefault();
  const currentUser = store.getCurrentUser();
  if (!currentUser || !currentUser.isInstitutionAdmin) return;
  const form = e.target;
  const message = form.broadcastMessage ? form.broadcastMessage.value.trim() : '';
  const attachmentUrl = form.broadcastLink ? form.broadcastLink.value.trim() : '';
  const expiryDays = form.broadcastExpiryDays ? parseInt(form.broadcastExpiryDays.value, 10) : 1;
  if (!message) return;

  if (attachmentUrl && typeof isAllowedAttachmentDomain === 'function' && !isAllowedAttachmentDomain(attachmentUrl)) {
    showToast('Please use a valid Google Drive, Docs, YouTube, Dropbox, or OneDrive URL.', 'warning');
    return;
  }

  const checkedBoxes = Array.from(form.querySelectorAll('input[name="targetClassIds"]:checked'));
  if (checkedBoxes.length === 0) {
    showToast('Please select at least one classroom.', 'warning');
    return;
  }

  const expiresAt = Number.isFinite(expiryDays) && expiryDays > 0
    ? new Date(Date.now() + expiryDays * 86400000).toISOString()
    : null;

  checkedBoxes.forEach(cb => {
    store.addClassroomNotice({
      classroomId: cb.value,
      teacherId: currentUser.id,
      teacherName: `${currentUser.name} (Inst. Admin)`,
      message,
      attachmentUrl,
      expiresAt
    });
  });

  showToast(`📣 Broadcast notice sent to ${checkedBoxes.length} classroom${checkedBoxes.length === 1 ? '' : 's'}!`, 'success');
  renderApp();
}

function openInstAdminResetPinModal(teacherId) {
  const teacher = store.getUserById(teacherId);
  if (!teacher) return;
  closeModal('inst-admin-reset-pin-modal');

  const bodyHtml = `
    <div style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">
      Set a new 4-digit login PIN for <strong>${escapeHtml(teacher.name)}</strong>.
    </div>
    <div class="form-group">
      <label class="form-label">New 4-digit PIN *</label>
      <input type="password" name="newPin" class="form-input" value="" placeholder="Enter new 4-digit PIN" maxlength="4" pattern="\\d{4}" inputmode="numeric" autocomplete="new-password" required />
    </div>
    <div style="display:flex;gap:10px;margin-top:16px;">
      ${uiButton({ label: '💾 Update PIN', type: 'submit', variant: 'primary', style: 'flex:1;' })}
      ${uiButton({ label: 'Cancel', variant: 'outline-secondary', onclick: "closeModal('inst-admin-reset-pin-modal')" })}
    </div>
  `;

  const modalHtml = uiFormModal({
    id: 'inst-admin-reset-pin-modal',
    title: '🔑 Reset Teacher PIN',
    onsubmit: `handleInstAdminResetPinSubmit(event, '${escapeHtml(teacher.id)}')`,
    bodyHtml
  });

  const container = document.getElementById('modal-container') || document.body;
  const temp = document.createElement('div');
  temp.innerHTML = modalHtml;
  container.appendChild(temp.firstElementChild);
}

function handleInstAdminResetPinSubmit(e, teacherId) {
  e.preventDefault();
  const pin = e.target.newPin ? e.target.newPin.value.trim() : '';
  if (!/^\d{4}$/.test(pin)) {
    showToast('Please enter a valid 4-digit numeric PIN.', 'warning');
    return;
  }
  store.updateUser(teacherId, { pin });
  closeModal('inst-admin-reset-pin-modal');
  showToast('🔑 Teacher PIN updated successfully!', 'success');
  renderApp();
}

function openInstAdminAddTeacherModal() {
  const currentUser = store.getCurrentUser();
  if (!currentUser || !currentUser.isInstitutionAdmin) return;
  const ctx = getInstitutionHubContext(currentUser);
  closeModal('inst-admin-add-teacher-modal');

  const bodyHtml = `
    <div style="padding:8px 10px;border-radius:8px;background:#eef2ff;border:1px solid #c7d2fe;font-size:12px;color:#3730a3;margin-bottom:12px;">
      🏛️ Auto-linked to <strong>${escapeHtml(ctx.inst.name)}</strong> ${ctx.inst.code ? `(${escapeHtml(ctx.inst.code)})` : ''}
    </div>
    <div class="form-group">
      <label class="form-label">Teacher Full Name *</label>
      <input type="text" name="teacherName" class="form-input" placeholder="e.g. Anitha Kumari" required />
    </div>
    <div class="form-group">
      <label class="form-label">Email Address *</label>
      <input type="email" name="teacherEmail" class="form-input" placeholder="teacher@school.edu" required />
    </div>
    <div class="form-group">
      <label class="form-label">4-digit Login PIN *</label>
      <input type="text" name="pin" class="form-input" value="1234" maxlength="4" pattern="\\d{4}" inputmode="numeric" required />
    </div>
    <div style="display:flex;gap:10px;margin-top:16px;">
      ${uiButton({ label: '✨ Add Teacher', type: 'submit', variant: 'primary', style: 'flex:1;' })}
      ${uiButton({ label: 'Cancel', variant: 'outline-secondary', onclick: "closeModal('inst-admin-add-teacher-modal')" })}
    </div>
  `;

  const modalHtml = uiFormModal({
    id: 'inst-admin-add-teacher-modal',
    title: '➕ Add Teacher to Institution',
    onsubmit: 'handleInstAdminAddTeacherSubmit(event)',
    bodyHtml
  });

  const container = document.getElementById('modal-container') || document.body;
  const temp = document.createElement('div');
  temp.innerHTML = modalHtml;
  container.appendChild(temp.firstElementChild);
}

function handleInstAdminAddTeacherSubmit(e) {
  e.preventDefault();
  const currentUser = store.getCurrentUser();
  if (!currentUser || !currentUser.isInstitutionAdmin) return;
  const ctx = getInstitutionHubContext(currentUser);
  const form = e.target;
  const teacherName = form.teacherName.value.trim();
  const email = form.teacherEmail.value.trim();
  const pin = form.pin.value.trim() || '1234';

  const res = store.createTeacherWorkspace({
    teacherName,
    institution: ctx.inst.name,
    institutionId: ctx.inst.id,
    institutionCode: ctx.inst.code || '',
    isFreelancer: false,
    email,
    pin,
    avatar: '🧑‍🏫'
  });

  closeModal('inst-admin-add-teacher-modal');
  showToast(`👩‍🏫 Teacher "${teacherName}" added! Code: ${res.family.code}`, 'success');
  renderApp();
}
