/**
 * Kids Study Tracker - Parent Classroom Widgets & Flows
 * Function-oriented UI built with ui-kit.js (zero raw HTML boilerplate)
 */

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

function getChildEnrolledClassroomStats(childId, activeTasks) {
  if (typeof isClassroomFeatureEnabled !== 'function' || !isClassroomFeatureEnabled()) {
    return { enrolledClassrooms: [], activeClsTasks: [], enriched: [] };
  }
  const enrolledClassrooms = (typeof store.getStudentClassrooms === 'function')
    ? store.getStudentClassrooms(childId, 'active')
    : [];
  const activeClsTasks = (activeTasks || []).filter(t => t.source === 'classroom');
  const enriched = enrolledClassrooms.map(cls => ({
    cls,
    dueCount: activeClsTasks.filter(t => t.classroomId === cls.id).length
  })).sort((a, b) => b.dueCount - a.dueCount);
  return { enrolledClassrooms, activeClsTasks, enriched };
}

function renderClassroomNoticeItemCard(n, isLatest) {
  const dateLabel = n.createdAt ? new Date(n.createdAt).toLocaleString() : 'Recently';
  const msgHtml = typeof linkifyNoticeText === 'function' ? linkifyNoticeText(n.message) : escapeHtml(n.message);

  const expiryLabel = n.expiresAt
    ? new Date(n.expiresAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    : '';
  const badges = uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
    uiBadge(`🏫 ${n.classroomName || 'Classroom'}`, 'solid-emerald'),
    isLatest ? uiBadge('🆕 LATEST', 'solid-amber') : '',
    expiryLabel ? uiTag('span', { style: 'font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:99px;background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;' }, `⏳ Until ${escapeHtml(expiryLabel)}`) : ''
  ]);

  const headerRow = uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;' }, [
    badges,
    uiTag('span', { style: `font-size:11px;font-weight:700;color:${isLatest ? '#92400e' : 'var(--text-muted)'};` }, `📅 ${escapeHtml(dateLabel)}`)
  ]);

  const messageBlock = uiTag('div', { style: 'font-size:13px;font-weight:600;color:var(--text-main);line-height:1.45;' }, msgHtml);

  const attachmentBlock = n.attachmentUrl
    ? uiTag('div', {}, uiTag('a', {
        href: n.attachmentUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        style: 'display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:99px;background:#ffffff;border:1px solid #a7f3d0;color:#059669;font-size:11.5px;font-weight:700;text-decoration:none;'
      }, '📎 Open Study Material ↗'))
    : '';

  return uiTag('div', {
    style: `background:${isLatest ? '#fffbeb' : 'var(--bg-surface-alt)'};border:${isLatest ? '1.5px solid #f59e0b' : '1px solid var(--border-color)'};border-radius:12px;padding:11px 13px;display:flex;flex-direction:column;gap:7px;`
  }, [headerRow, messageBlock, attachmentBlock]);
}

function openParentAllNoticesModal(childId) {
  const child = store.getUserById(childId) || { name: 'Student' };
  const { allNotices } = getStudentAllClassroomNotices(childId);
  const filtered = parentOverviewNoticeClassroomFilter === 'all'
    ? allNotices
    : allNotices.filter(n => n.classroomId === parentOverviewNoticeClassroomFilter);

  const bodyHtml = filtered.length === 0
    ? uiEmptyState('No notices found.')
    : filtered.map((n, i) => renderClassroomNoticeItemCard(n, i === 0)).join('');

  const footerHtml = uiTag('div', { style: 'width:100%;display:flex;justify-content:flex-end;' },
    uiButton({
      label: 'Close',
      variant: 'primary',
      onclick: "uiCloseModal('parent-all-notices-modal')",
      style: 'height:34px;padding:0 16px;font-size:12.5px;font-weight:700;'
    })
  );

  uiOpenModal({
    id: 'parent-all-notices-modal',
    title: `📢 Classroom Notices (${filtered.length})`,
    subtitle: `Updates & study materials for ${child.name}`,
    bodyHtml,
    footerHtml,
    maxWidth: '540px',
    zIndex: 10040
  });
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

  const selectControl = enrolledClassrooms.length > 1
    ? uiTag('select', {
        onchange: 'parentOverviewNoticeClassroomFilter=this.value;renderApp();',
        title: 'Filter by Classroom',
        style: 'height:32px;min-height:32px;box-sizing:border-box;padding:0 10px;line-height:30px;border:1px solid var(--border-color);border-radius:99px;font-size:11.5px;font-weight:700;font-family:inherit;background:var(--bg-surface-alt);color:var(--text-main);cursor:pointer;'
      }, [
        uiTag('option', { value: 'all', selected: parentOverviewNoticeClassroomFilter === 'all' }, `🏫 All Classrooms (${enrolledClassrooms.length})`),
        ...enrolledClassrooms.map(c => uiTag('option', { value: c.id, selected: parentOverviewNoticeClassroomFilter === c.id }, escapeHtml(c.name)))
      ])
    : '';

  const viewAllBtn = filteredNotices.length > 1
    ? uiButton({
        label: `View All (${filteredNotices.length})`,
        variant: 'secondary',
        onclick: `openParentAllNoticesModal('${child.id}')`,
        style: 'height:32px;padding:0 11px;font-size:11.5px;font-weight:700;border-radius:99px;'
      })
    : '';

  const header = uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;' }, [
    uiTag('div', { style: 'display:flex;align-items:center;gap:8px;' },
      uiTag('span', { style: 'font-size:15px;font-weight:800;color:var(--text-main);' }, `📢 Classroom Notices (${filteredNotices.length})`)
    ),
    uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [selectControl, viewAllBtn])
  ]);

  const list = uiTag('div', { style: 'display:flex;flex-direction:column;gap:8px;' },
    visibleNotices.map((n, i) => renderClassroomNoticeItemCard(n, i === 0))
  );

  return uiTag('div', { className: 'card', style: 'padding:16px 18px;margin-bottom:16px;border-left:4px solid #059669;' }, [header, list]);
}

function renderParentTeacherReportCard(r, isLatest = false) {
  const dateLabel = r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '';
  const statsText = r.stats && r.stats.completedTasks !== undefined
    ? `${r.stats.completedTasks}/${r.stats.totalTasks} (${r.stats.completionPct}%)`
    : 'N/A';
  const ptsText = r.stats && r.stats.earnedPoints ? r.stats.earnedPoints : 0;

  const titleRow = uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
    uiTag('span', { style: 'font-size:13.5px;font-weight:800;color:var(--text-main);' }, `🏫 ${escapeHtml(r.classroomName || 'Classroom')} • ${escapeHtml(r.periodLabel)}`),
    isLatest ? uiBadge('🆕 LATEST', 'solid-indigo') : ''
  ]);

  const metaLine = `Teacher: ${r.teacherName} • Completed: ${statsText} • ⭐ ${ptsText} pts${dateLabel ? ` • 📅 ${dateLabel}` : ''}`;
  const infoCol = uiTag('div', { style: 'min-width:0;flex:1;' }, [
    titleRow,
    uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);margin-top:2px;' }, escapeHtml(metaLine))
  ]);

  const statusAction = r.acknowledgedByParent
    ? uiTag('span', { style: 'font-size:11.5px;font-weight:800;color:#059669;background:#ecfdf5;border:1px solid #a7f3d0;padding:5px 10px;border-radius:8px;white-space:nowrap;flex-shrink:0;' }, '✅ Acknowledged')
    : uiButton({
        label: '✍️ Acknowledge Report',
        variant: 'primary',
        onclick: `handleAcknowledgeTeacherReport('${r.id}')`,
        style: 'font-size:12px;padding:6px 12px;white-space:nowrap;flex-shrink:0;'
      });

  const topRow = uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;' }, [infoCol, statusAction]);
  const remarksBox = uiTag('div', {
    style: 'font-size:12.5px;color:var(--text-main);font-style:italic;background:var(--bg-surface);padding:8px 10px;border-radius:8px;border:1px solid var(--border-color);'
  }, `"${escapeHtml(r.remarks)}"`);

  return uiTag('div', {
    className: 'parent-teacher-report-card-item',
    'data-search': `${r.classroomName || ''} ${r.teacherName || ''} ${r.periodLabel || ''} ${r.remarks || ''}`,
    style: `background:${isLatest ? '#eef2ff' : 'var(--bg-surface-alt)'};border:${isLatest ? '1.5px solid #818cf8' : '1px solid var(--border-color)'};border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;`
  }, [topRow, remarksBox]);
}

function filterParentTeacherCardsList(query) {
  parentReportCardSearch = query || '';
  filterDomItemsByQuery('.parent-teacher-report-card-item', parentReportCardSearch, {
    dataAttr: 'search',
    emptyId: 'parent-teacher-cards-empty'
  });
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
  const taskData = getChildWeeklyTaskData(childId);
  const { activeClsTasks, enriched } = getChildEnrolledClassroomStats(childId, taskData.activeTasks);

  const bodyHtml = enriched.map(({ cls, dueCount }) => {
    const left = uiTag('div', { style: 'min-width:0;flex:1;' }, [
      uiTag('div', { style: 'font-size:13.5px;font-weight:800;color:#065f46;' }, `🏫 ${escapeHtml(cls.name)}`),
      uiTag('div', { style: 'font-size:11.5px;color:#047857;margin-top:2px;' }, `${escapeHtml(cls.institution || cls.teacherName || 'Classroom')} • ${escapeHtml(cls.code)}`)
    ]);
    const pill = uiTag('span', {
      style: `font-size:11.5px;font-weight:800;padding:4px 10px;border-radius:99px;background:#ffffff;color:${dueCount > 0 ? '#059669' : '#64748b'};border:1px solid #a7f3d0;white-space:nowrap;flex-shrink:0;`
    }, `${dueCount > 0 ? `📝 ${dueCount} active` : '✓ 0 due'} ➔`);
    return uiTag('button', {
      type: 'button',
      onclick: `uiCloseModal('parent-enrolled-classrooms-modal'); openParentClassroomTasks('${cls.id}');`,
      style: 'width:100%;text-align:left;padding:11px 13px;border-radius:12px;border:1px solid #a7f3d0;background:#ecfdf5;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;font-family:inherit;'
    }, [left, pill]);
  }).join('');

  const footerHtml = [
    uiButton({
      label: `All Classroom Tasks (${activeClsTasks.length})`,
      variant: 'secondary',
      onclick: "uiCloseModal('parent-enrolled-classrooms-modal'); openParentClassroomTasks('all');",
      style: 'height:34px;padding:0 12px;font-size:12px;font-weight:700;'
    }),
    uiButton({
      label: 'Close',
      variant: 'primary',
      onclick: "uiCloseModal('parent-enrolled-classrooms-modal')",
      style: 'height:34px;padding:0 16px;font-size:12.5px;font-weight:700;'
    })
  ].join('');

  uiOpenModal({
    id: 'parent-enrolled-classrooms-modal',
    title: `🏫 Enrolled Classrooms (${enriched.length})`,
    subtitle: `Click a classroom to view its active tasks for ${child.name}`,
    bodyHtml,
    footerHtml,
    maxWidth: '480px',
    zIndex: 10045
  });
}

function renderParentEnrolledClassroomsStrip(child, activeTasks) {
  const { enrolledClassrooms, activeClsTasks, enriched } = getChildEnrolledClassroomStats(child.id, activeTasks);
  if (enrolledClassrooms.length === 0) return '';

  const totalActiveCount = activeClsTasks.length;
  const maxVisiblePills = 2;
  const visiblePills = enriched.slice(0, maxVisiblePills);
  const extraCount = enriched.length - visiblePills.length;

  const summaryBtn = uiTag('button', {
    type: 'button',
    onclick: `openParentEnrolledClassroomsModal('${child.id}')`,
    style: 'background:#059669;color:#ffffff;border:none;border-radius:99px;padding:4px 10px;font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;'
  }, `🏫 ${enrolledClassrooms.length} Classroom${enrolledClassrooms.length === 1 ? '' : 's'} Enrolled`);

  const pillButtons = visiblePills.map(({ cls, dueCount }) =>
    uiTag('button', {
      type: 'button',
      onclick: `openParentClassroomTasks('${cls.id}')`,
      title: `View tasks from ${cls.name}`,
      style: 'background:#ffffff;color:#065f46;border:1px solid #a7f3d0;border-radius:99px;padding:4px 10px;font-size:11.5px;font-weight:700;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;'
    }, [
      uiTag('span', {}, escapeHtml(cls.name)),
      uiTag('span', { style: `font-size:10.5px;font-weight:800;color:${dueCount > 0 ? '#059669' : '#64748b'};` }, `• ${dueCount} due`)
    ])
  );

  const moreBtn = extraCount > 0
    ? uiTag('button', {
        type: 'button',
        onclick: `openParentEnrolledClassroomsModal('${child.id}')`,
        style: 'background:#ffffff;color:#047857;border:1px dashed #34d399;border-radius:99px;padding:4px 10px;font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;white-space:nowrap;'
      }, `+${extraCount} more ▾`)
    : '';

  const leftGroup = uiTag('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0;' }, [
    summaryBtn,
    ...pillButtons,
    moreBtn
  ]);

  const rightBtn = uiTag('button', {
    type: 'button',
    onclick: "openParentClassroomTasks('all')",
    style: 'background:#ffffff;color:#059669;border:1px solid #a7f3d0;border-radius:99px;padding:5px 12px;font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;flex-shrink:0;'
  }, `📝 ${totalActiveCount} Active Task${totalActiveCount === 1 ? '' : 's'} ➔`);

  return uiTag('div', {
    className: 'card',
    style: 'padding:10px 14px;margin-bottom:16px;border-radius:12px;background:linear-gradient(90deg,#ecfdf5 0%,#f0fdfa 100%);border:1px solid #a7f3d0;border-left:4px solid #059669;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;'
  }, [leftGroup, rightBtn]);
}

function handleAcknowledgeTeacherReport(reportId) {
  const user = store.getCurrentUser();
  if (typeof store.acknowledgeProgressReport === 'function') {
    store.acknowledgeProgressReport(reportId, user ? user.name : 'Parent');
    showToast('Progress Report acknowledged! Teacher has been notified.', 'success');
    renderApp();
  }
}
