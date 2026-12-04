/**
 * Kids Study Tracker - Teacher Classrooms Directory & Notices Tab
 * Function-oriented UI built with ui-kit.js
 */

function handlePostTeacherNotice(e) {
  e.preventDefault();
  const currentUser = store.getCurrentUser();
  const cls = store.getClassroomById(activeTeacherClassroomId);
  if (!currentUser || !cls) return;

  const form = e.target;
  const msgInput = (form && form.querySelector('[name="noticeMessage"]')) || document.getElementById('teacher-quick-notice-msg');
  const linkInput = (form && form.querySelector('[name="noticeLink"]')) || document.getElementById('teacher-quick-notice-link');
  const expiryInput = (form && form.querySelector('[name="noticeExpiryDays"]')) || document.getElementById('teacher-quick-notice-expiry');
  const message = msgInput ? msgInput.value.trim() : '';
  const attachmentUrl = linkInput ? linkInput.value.trim() : '';
  const expiryDays = expiryInput ? parseInt(expiryInput.value, 10) : 1;
  const expiresAt = Number.isFinite(expiryDays) && expiryDays > 0
    ? new Date(Date.now() + expiryDays * 86400000).toISOString()
    : null;

  if (!message) return;
  if (attachmentUrl && !isAllowedAttachmentDomain(attachmentUrl)) {
    showToast('Please use a valid Google Drive, Docs, YouTube, Dropbox, or OneDrive URL.', 'warning');
    return;
  }

  store.addClassroomNotice({
    classroomId: cls.id,
    teacherId: currentUser.id,
    teacherName: currentUser.name,
    message,
    attachmentUrl,
    expiresAt
  });
  if (typeof showToast === 'function') {
    showToast(expiresAt ? `📢 Notice posted (auto-expires in ${expiryDays}d)!` : '📢 Notice posted to classroom!', 'success');
  }
  renderApp();
}

function handleDeleteTeacherNotice(noticeId) {
  if (!noticeId || typeof store.deleteClassroomNotice !== 'function') return;
  store.deleteClassroomNotice(noticeId);
  if (typeof showToast === 'function') {
    showToast('🗑️ Notice removed.', 'info');
  }
  renderApp();
}

function formatNoticeExpiryPill(n, isExpired) {
  if (!n || !n.expiresAt) {
    return uiTag('span', {
      style: 'font-size:11px;font-weight:700;background:var(--bg-surface);color:var(--text-muted);border:1px solid var(--border-color);padding:3px 8px;border-radius:8px;'
    }, '♾️ No Expiry');
  }
  const expDate = new Date(n.expiresAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  if (isExpired) {
    return uiTag('span', {
      style: 'font-size:11px;font-weight:800;background:#ffe4e6;color:#be123c;border:1px solid #fecdd3;padding:3px 8px;border-radius:8px;'
    }, `⌛ Expired (${escapeHtml(expDate)})`);
  }
  return uiTag('span', {
    style: 'font-size:11px;font-weight:700;background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;padding:3px 8px;border-radius:8px;'
  }, `⏳ Expires ${escapeHtml(expDate)}`);
}

function renderTeacherNoticeCard(n, isLatest, isExpired = false) {
  const dateLabel = n.createdAt ? new Date(n.createdAt).toLocaleString() : 'Recently';
  const topRow = uiTag('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;' }, [
    uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
      !isExpired && isLatest ? uiBadge('🆕 LATEST', 'solid-amber') : '',
      uiTag('span', {
        style: `font-size:11.5px;font-weight:800;background:${!isExpired && isLatest ? '#fef3c7' : 'var(--bg-surface)'};color:${!isExpired && isLatest ? '#92400e' : 'var(--text-main)'};border:1px solid ${!isExpired && isLatest ? '#fde68a' : 'var(--border-color)'};padding:3px 9px;border-radius:8px;`
      }, `📅 ${escapeHtml(dateLabel)}`),
      formatNoticeExpiryPill(n, isExpired)
    ]),
    uiTag('div', { style: 'display:flex;align-items:center;gap:8px;' }, [
      n.teacherName ? uiTag('span', { style: 'font-size:11px;font-weight:700;color:var(--text-muted);' }, `🧑‍🏫 ${escapeHtml(n.teacherName)}`) : '',
      uiTag('button', {
        type: 'button',
        onclick: `handleDeleteTeacherNotice('${n.id}')`,
        title: 'Delete Notice',
        style: 'background:transparent;border:1px solid var(--border-color);border-radius:6px;padding:2px 6px;font-size:11px;cursor:pointer;color:var(--text-muted);'
      }, '🗑️')
    ])
  ]);

  const msgBox = uiTag('div', {
    style: `background:#fff;border:1px solid ${!isExpired && isLatest ? '#fde68a' : 'var(--border-color)'};border-radius:10px;padding:11px 13px;font-size:13.5px;font-weight:600;color:var(--text-main);line-height:1.5;`
  }, linkifyNoticeText(n.message));

  const attachBox = n.attachmentUrl
    ? uiTag('div', {}, uiTag('a', {
        href: n.attachmentUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        style: 'display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:8px;background:#eef2ff;border:1px solid #c7d2fe;color:#4f46e5;font-size:12px;font-weight:800;text-decoration:none;'
      }, '📎 Open Study Material ↗'))
    : '';

  return uiTag('div', {
    style: `border:${!isExpired && isLatest ? '2px solid #f59e0b' : '1px solid var(--border-color)'};background:${!isExpired && isLatest ? '#fffbeb' : 'var(--bg-surface-alt)'};border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px;${isExpired ? 'opacity:0.78;' : ''}`
  }, [topRow, msgBox, attachBox]);
}

function renderTeacherNoticesTab(notices) {
  const allClassNotices = (typeof activeTeacherClassroomId !== 'undefined' && activeTeacherClassroomId && typeof store.getClassroomNotices === 'function')
    ? store.getClassroomNotices(activeTeacherClassroomId, { includeExpired: true })
    : (notices || []);
  const activeNotices = allClassNotices
    .filter(n => typeof store.isNoticeExpired !== 'function' || !store.isNoticeExpired(n))
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  const expiredNotices = allClassNotices
    .filter(n => typeof store.isNoticeExpired === 'function' && store.isNoticeExpired(n))
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  const composeCard = uiTag('div', { style: 'border:1px solid #c7d2fe;background:#eef2ff;border-radius:14px;padding:14px 16px;' }, [
    uiTag('div', { style: 'font-size:14px;font-weight:800;color:#3730a3;margin-bottom:8px;' }, '✍️ Post New Notice / Study Material'),
    uiTag('form', { onsubmit: 'handlePostTeacherNotice(event)', style: 'display:flex;flex-direction:column;gap:8px;' }, [
      uiTag('textarea', {
        name: 'noticeMessage',
        required: true,
        rows: 3,
        placeholder: 'Write your notice or announcement here... (Any https:// link pasted here will automatically become clickable!)',
        style: 'width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #c7d2fe;border-radius:10px;font-size:13px;font-family:inherit;background:#fff;color:var(--text-main);resize:vertical;line-height:1.45;'
      }),
      uiTag('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;' }, [
        uiTag('input', {
          name: 'noticeLink',
          type: 'url',
          placeholder: 'Optional Google Drive / YouTube / Study Material URL (https://...)',
          style: 'flex:1;min-width:220px;height:38px;box-sizing:border-box;padding:0 12px;border:1px solid #c7d2fe;border-radius:10px;font-size:12.5px;font-family:inherit;background:#fff;color:var(--text-main);'
        }),
        uiTag('select', {
          name: 'noticeExpiryDays',
          title: 'Auto-Expire Duration',
          style: 'width:auto;min-width:155px;height:38px;box-sizing:border-box;padding:0 12px;border:1px solid #c7d2fe;border-radius:10px;font-size:12.5px;font-weight:700;font-family:inherit;background:#fff;color:#3730a3;text-align:left;text-align-last:left;line-height:normal;'
        }, [
          uiTag('option', { value: '1', selected: true }, '⏳ 1 Day (Default)'),
          uiTag('option', { value: '3' }, '⏳ 3 Days'),
          uiTag('option', { value: '7' }, '⏳ 7 Days'),
          uiTag('option', { value: '30' }, '⏳ 30 Days'),
          uiTag('option', { value: '0' }, '♾️ Never Expire')
        ]),
        uiButton({
          label: '📢 Post Notice',
          type: 'submit',
          variant: 'primary',
          style: 'height:38px;padding:0 18px;font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:6px;'
        })
      ])
    ])
  ]);

  const listBody = activeNotices.length === 0
    ? uiTag('div', { style: 'font-size:13px;color:var(--text-muted);padding:16px;text-align:center;border:1px dashed var(--border-color);border-radius:12px;' },
        'No active notices. Use the box above to post a new notice!'
      )
    : activeNotices.map((n, idx) => renderTeacherNoticeCard(n, idx === 0, false)).join('');

  const listSection = uiTag('div', { style: 'display:flex;flex-direction:column;gap:10px;' }, [
    uiTag('div', { style: 'font-size:13.5px;font-weight:800;color:var(--text-main);' }, `📢 Active Notices (${activeNotices.length})`),
    listBody
  ]);

  const expiredSection = expiredNotices.length > 0
    ? uiTag('div', { style: 'display:flex;flex-direction:column;gap:10px;margin-top:6px;padding-top:12px;border-top:1px dashed var(--border-color);' }, [
        uiTag('div', { style: 'font-size:12.5px;font-weight:800;color:var(--text-muted);' }, `⌛ Expired Notices (${expiredNotices.length} — hidden from students & parents)`),
        expiredNotices.map(n => renderTeacherNoticeCard(n, false, true)).join('')
      ])
    : '';

  return uiTag('div', { style: 'display:flex;flex-direction:column;gap:14px;' }, [composeCard, listSection, expiredSection]);
}

function renderTeacherClassroomDirectoryCard(cls, { isArchivedView, isCurrent }) {
  const clsStudents = store.getClassroomEnrollments(cls.id, 'active');
  const clsPending = store.getClassroomEnrollments(cls.id, 'pending');
  const clsTaskCount = getGroupedClassroomAssignments(store.getTasksForClassroom(cls.id)).length;
  const metaLine = [
    cls.institution || 'Classroom',
    cls.syllabus || 'General',
    (cls.grade && cls.grade !== 'general') ? `Class ${cls.grade}` : '',
    cls.subject || ''
  ].filter(Boolean).join(' • ');

  const topLeft = uiTag('div', { style: 'min-width:0;flex:1;' }, [
    uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
      uiTag('h3', {
        onclick: !isArchivedView ? `selectTeacherClassroom('${cls.id}'); switchTeacherHubTab('overview');` : undefined,
        title: !isArchivedView ? 'Open Classroom' : undefined,
        style: `margin:0;font-size:15px;font-weight:800;color:var(--text-main);${!isArchivedView ? 'cursor:pointer;' : ''}line-height:1.25;`
      }, escapeHtml(cls.name)),
      isCurrent ? uiTag('span', { style: 'font-size:9.5px;font-weight:800;background:#10b981;color:#fff;padding:2px 7px;border-radius:99px;letter-spacing:0.3px;' }, 'ACTIVE') : '',
      isArchivedView ? uiTag('span', { style: 'font-size:9.5px;font-weight:800;background:#64748b;color:#fff;padding:2px 7px;border-radius:99px;letter-spacing:0.3px;' }, '📦 ARCHIVED') : ''
    ]),
    uiTag('div', { style: 'font-size:11.5px;color:var(--text-muted);margin-top:3px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' }, escapeHtml(metaLine)),
    isArchivedView && cls.archivedAt
      ? uiTag('div', { style: 'font-size:11px;color:var(--text-muted);margin-top:2px;' }, `📅 Archived: ${new Date(cls.archivedAt).toLocaleDateString()}`)
      : ''
  ]);

  const codePill = uiTag('span', { style: 'font-size:11px;font-weight:800;background:var(--primary-light);color:var(--primary-hover);border:1px solid var(--border-color);padding:3px 8px;border-radius:7px;letter-spacing:0.5px;flex-shrink:0;' }, escapeHtml(cls.code));

  const statBadgeStyle = `font-size:11px;font-weight:700;background:${isCurrent ? 'var(--bg-surface)' : 'var(--bg-surface-alt)'};border:1px solid ${isCurrent ? 'var(--primary)' : 'var(--border-color)'};padding:3px 8px;border-radius:99px;`;
  const statsGroup = uiTag('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
    uiTag('span', { style: statBadgeStyle }, `🎓 ${clsStudents.length}`),
    uiTag('span', { style: statBadgeStyle }, `📝 ${clsTaskCount}`),
    !isArchivedView && clsPending.length > 0
      ? uiTag('span', { style: 'font-size:11px;font-weight:700;background:#fef3c7;color:#92400e;border:1px solid #fde68a;padding:3px 8px;border-radius:99px;' }, `⏳ ${clsPending.length} Pending`)
      : ''
  ]);

  const actionBtns = isArchivedView
    ? [
        uiButton({ label: '♻️ Restore', variant: 'primary', onclick: `handleRestoreClassroom('${cls.id}')`, style: 'height:34px;padding:0 12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:4px;' }),
        uiButton({ label: '🗑️', variant: 'secondary', onclick: `handleDeleteClassroom('${cls.id}')`, style: 'width:34px;height:34px;padding:0;font-size:13px;color:#dc2626;display:inline-flex;align-items:center;justify-content:center;', title: 'Delete Classroom' })
      ]
    : [
        uiButton({ label: '✏️ Edit', variant: 'secondary', onclick: `openCreateClassroomModal('${cls.id}')`, style: 'height:34px;padding:0 11px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:4px;', title: 'Edit Classroom' }),
        uiButton({ label: '📋 Link', variant: 'secondary', onclick: `copyClassroomJoinLink('${cls.code}', this)`, style: 'height:34px;padding:0 11px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:4px;', title: 'Copy Invite Link' }),
        uiButton({ label: '📦', variant: 'secondary', onclick: `handleArchiveClassroom('${cls.id}')`, style: 'width:34px;height:34px;padding:0;font-size:13px;display:inline-flex;align-items:center;justify-content:center;', title: 'Archive Classroom' }),
        uiButton({ label: '🗑️', variant: 'secondary', onclick: `handleDeleteClassroom('${cls.id}')`, style: 'width:34px;height:34px;padding:0;font-size:13px;color:#dc2626;display:inline-flex;align-items:center;justify-content:center;', title: 'Delete Classroom' })
      ];

  return uiTag('div', {
    className: 'card',
    style: `padding:12px 14px;border-radius:12px;display:flex;flex-direction:column;gap:10px;border:${isCurrent ? '1.5px solid var(--primary)' : '1px solid var(--border-color)'};background:${isCurrent ? 'var(--primary-light)' : (isArchivedView ? 'var(--bg-surface-alt)' : 'var(--bg-surface)')};`
  }, [
    uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:flex-start;gap:10px;' }, [topLeft, codePill]),
    uiTag('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:8px;border-top:1px solid var(--border-color);flex-wrap:wrap;' }, [
      statsGroup,
      uiTag('div', { style: 'display:flex;align-items:center;gap:5px;flex-shrink:0;' }, actionBtns)
    ])
  ]);
}

function renderTeacherClassroomsDirectory(classrooms, archivedClassrooms = [], activeCls = null) {
  const isArchivedView = teacherClassroomsSubTab === 'archived';
  const displayedList = isArchivedView ? archivedClassrooms : classrooms;

  const headerCard = uiTag('div', { className: 'card', style: 'padding:12px 16px;border-radius:12px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;' }, [
    uiTag('div', { style: 'display:flex;align-items:center;gap:10px;min-width:0;' }, [
      uiTag('div', { style: 'width:36px;height:36px;border-radius:10px;background:var(--primary-light);border:1px solid var(--border-color);display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0;' }, '🏫'),
      uiTag('div', { style: 'min-width:0;' }, [
        uiTag('div', { style: 'font-size:15px;font-weight:800;color:var(--text-main);' }, 'My Classrooms'),
        uiTag('div', { style: 'font-size:12px;color:var(--text-muted);' }, 'Manage active classrooms or view &amp; restore archived classrooms.')
      ])
    ]),
    uiTag('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;' }, [
      uiTag('div', { style: 'display:inline-flex;background:var(--bg-surface-alt);padding:3px;border-radius:10px;border:1px solid var(--border-color);gap:3px;' }, [
        uiButton({
          label: `🟢 Active (${classrooms.length})`,
          variant: !isArchivedView ? 'primary' : 'secondary',
          onclick: "teacherClassroomsSubTab='active';renderApp();",
          style: 'height:32px;padding:0 11px;font-size:12px;font-weight:700;'
        }),
        uiButton({
          label: `📦 Archived (${archivedClassrooms.length})`,
          variant: isArchivedView ? 'primary' : 'secondary',
          onclick: "teacherClassroomsSubTab='archived';renderApp();",
          style: 'height:32px;padding:0 11px;font-size:12px;font-weight:700;'
        })
      ]),
      uiButton({
        label: '➕ New Classroom',
        variant: 'primary',
        onclick: 'openCreateClassroomModal()',
        style: 'height:36px;padding:0 14px;font-size:12.5px;font-weight:700;display:inline-flex;align-items:center;gap:5px;flex-shrink:0;'
      })
    ])
  ]);

  const body = displayedList.length === 0
    ? uiTag('div', { className: 'card', style: 'padding:32px 20px;border-radius:12px;text-align:center;' }, [
        uiTag('div', { style: 'font-size:34px;margin-bottom:8px;' }, isArchivedView ? '📦' : '🏫'),
        uiTag('div', { style: 'font-size:15.5px;font-weight:800;margin-bottom:4px;color:var(--text-main);' }, isArchivedView ? 'No Archived Classrooms' : 'No Active Classrooms Yet'),
        uiTag('div', { style: 'font-size:12.5px;color:var(--text-muted);max-width:400px;margin:0 auto 14px;' },
          isArchivedView
            ? 'Archived classrooms will appear here so you can review details or restore them anytime.'
            : 'Create your first classroom to get a shareable Class Code and start adding students.'
        ),
        !isArchivedView
          ? uiButton({ label: '➕ Create Classroom', variant: 'primary', onclick: 'openCreateClassroomModal()', style: 'height:34px;padding:0 16px;font-size:12.5px;font-weight:700;' })
          : ''
      ])
    : uiTag('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:12px;align-items:start;' },
        displayedList.map(cls => renderTeacherClassroomDirectoryCard(cls, {
          isArchivedView,
          isCurrent: !isArchivedView && activeCls && activeCls.id === cls.id
        }))
      );

  return uiTag('div', { style: 'display:flex;flex-direction:column;gap:12px;' }, [headerCard, body]);
}
